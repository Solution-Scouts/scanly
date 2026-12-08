// Orders: public placement + tracking, admin list + status updates, opening hours.
const crypto = require('crypto');
const { db } = require('./db');

const STATUSES = ['new', 'preparing', 'ready', 'completed', 'cancelled'];
const CUSTOMER_CANCELLABLE = 'new';
const ORDER_TYPES = { pickup: 'accept_pickup', takeaway: 'accept_takeaway', dine_in: 'accept_dine_in' };
const PAY_METHODS = ['cash', 'instapay', 'vodafone', ''];
const TIME_ZONE = 'Africa/Cairo';
const MAX_ITEMS = 50;
const MAX_QTY = 50;
const RATE_LIMIT = { windowMs: 60 * 1000, max: 8 };
const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

db.exec(`
  CREATE TABLE IF NOT EXISTS orders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    restaurant_id INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    code TEXT NOT NULL UNIQUE,
    number INTEGER NOT NULL,
    status TEXT NOT NULL DEFAULT 'new',
    order_type TEXT NOT NULL,
    table_no TEXT DEFAULT '',
    pay_method TEXT DEFAULT '',
    customer_name TEXT NOT NULL,
    customer_phone TEXT NOT NULL,
    notes TEXT DEFAULT '',
    total REAL NOT NULL,
    items_json TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );
  CREATE INDEX IF NOT EXISTS idx_orders_rest_created ON orders(restaurant_id, created_at DESC);
`);

// ---------- Opening hours ----------
const toMinutes = hhmm => {
  const m = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm || '');
  return m ? Number(m[1]) * 60 + Number(m[2]) : null;
};

/** True when `minuteOfDay` falls inside [open, close). Supports overnight ranges. Empty hours = always open. */
function isOpenAt(open, close, minuteOfDay) {
  const o = toMinutes(open);
  const c = toMinutes(close);
  if (o === null || c === null || o === c) return true;
  return o < c ? minuteOfDay >= o && minuteOfDay < c : minuteOfDay >= o || minuteOfDay < c;
}

function cairoMinuteOfDay(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: TIME_ZONE, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now);
  const get = type => Number(parts.find(p => p.type === type).value);
  return get('hour') * 60 + get('minute');
}

const isRestaurantOpen = rest => isOpenAt(rest.open_time, rest.close_time, cairoMinuteOfDay());
const isValidTime = v => v === '' || toMinutes(v) !== null;

// ---------- Rate limiting (per IP, in memory) ----------
const hits = new Map();
function rateLimited(ip) {
  const now = Date.now();
  const recent = (hits.get(ip) || []).filter(ts => now - ts < RATE_LIMIT.windowMs);
  hits.set(ip, [...recent, now]);
  return recent.length >= RATE_LIMIT.max;
}

// ---------- Helpers ----------
function newCode() {
  const bytes = crypto.randomBytes(8);
  return [...bytes].map(b => CODE_ALPHABET[b % CODE_ALPHABET.length]).join('');
}

const cleanText = (v, max) => String(v || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, max);

function publicOrder(row, rest) {
  return {
    code: row.code,
    number: row.number,
    status: row.status,
    order_type: row.order_type,
    table_no: row.table_no,
    pay_method: row.pay_method,
    total: row.total,
    items: JSON.parse(row.items_json),
    created_at: row.created_at,
    updated_at: row.updated_at,
    restaurant: rest ? { slug: rest.slug, name_ar: rest.name_ar, name_en: rest.name_en } : undefined,
  };
}

/** Re-prices the requested items from the DB. Returns { items, total } or { error }. */
function priceItems(restId, rawItems) {
  if (!Array.isArray(rawItems) || !rawItems.length || rawItems.length > MAX_ITEMS) return { error: 'Invalid items' };
  const getProd = db.prepare('SELECT * FROM products WHERE id = ? AND restaurant_id = ?');
  const getVar = db.prepare('SELECT * FROM product_variants WHERE id = ? AND product_id = ?');
  const getAddon = db.prepare('SELECT * FROM product_addons WHERE id = ? AND product_id = ?');
  const items = [];
  for (const raw of rawItems) {
    const qty = Math.floor(Number(raw.qty));
    if (!(qty >= 1 && qty <= MAX_QTY)) return { error: 'Invalid quantity' };
    const prod = getProd.get(Number(raw.product_id), restId);
    if (!prod || !prod.is_available) return { error: 'Product unavailable' };
    const variant = getVar.get(Number(raw.variant_id), prod.id);
    if (!variant) return { error: 'Invalid variant' };
    const addonIds = Array.isArray(raw.addon_ids) ? raw.addon_ids : [];
    const addons = addonIds.map(id => getAddon.get(Number(id), prod.id));
    if (addons.some(a => !a)) return { error: 'Invalid add-on' };
    const unit = variant.price + addons.reduce((s, a) => s + a.price, 0);
    items.push({
      product_id: prod.id,
      variant_id: variant.id,
      addon_ids: addons.map(a => a.id),
      name_ar: prod.name_ar, name_en: prod.name_en,
      variant_ar: variant.label_ar, variant_en: variant.label_en,
      addons: addons.map(a => ({ label_ar: a.label_ar, label_en: a.label_en, price: a.price })),
      note: cleanText(raw.note, 200),
      qty,
      unit_price: unit,
      line_total: unit * qty,
    });
  }
  return { items, total: items.reduce((s, i) => s + i.line_total, 0) };
}

function validateOrderMeta(rest, body) {
  const orderType = String(body.order_type || '');
  if (!ORDER_TYPES[orderType] || rest[ORDER_TYPES[orderType]] === 0) return { error: 'Order type not available' };
  const tableNo = cleanText(body.table, 6);
  if (orderType === 'dine_in' && !tableNo) return { error: 'Table number required' };
  const payMethod = String(body.pay_method || '');
  if (!PAY_METHODS.includes(payMethod)) return { error: 'Invalid payment method' };
  const name = cleanText(body.customer_name, 60);
  const phone = cleanText(body.customer_phone, 20).replace(/[^0-9+]/g, '');
  if (!name || phone.length < 7) return { error: 'Name and phone are required' };
  return { orderType, tableNo: orderType === 'dine_in' ? tableNo : '', payMethod, name, phone, notes: cleanText(body.notes, 300) };
}

function createOrder(rest, meta, priced) {
  const todayCount = db.prepare(`
    SELECT COUNT(*) AS c FROM orders WHERE restaurant_id = ? AND date(created_at, '+2 hours') = date('now', '+2 hours')
  `).get(rest.id).c;
  const code = newCode();
  db.prepare(`
    INSERT INTO orders (restaurant_id, code, number, order_type, table_no, pay_method, customer_name, customer_phone, notes, total, items_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(rest.id, code, todayCount + 1, meta.orderType, meta.tableNo, meta.payMethod, meta.name, meta.phone, meta.notes, priced.total, JSON.stringify(priced.items));
  return db.prepare('SELECT * FROM orders WHERE code = ?').get(code);
}

// ---------- Route handlers (return true when handled) ----------
async function handlePublicOrderRoutes(req, res, url, h) {
  const { pathname } = url;
  const trackMatch = pathname.match(/^\/api\/public\/orders\/track\/([A-Z0-9]{8})$/);
  if (trackMatch && req.method === 'GET') {
    const row = db.prepare('SELECT * FROM orders WHERE code = ?').get(trackMatch[1]);
    if (!row) return h.sendError(res, 404, 'Order not found'), true;
    const rest = db.prepare('SELECT slug, name_ar, name_en FROM restaurants WHERE id = ?').get(row.restaurant_id);
    return h.sendJson(res, 200, { order: publicOrder(row, rest) }), true;
  }

  // The secret 8-char tracking code is the customer's proof of ownership.
  const cancelMatch = pathname.match(/^\/api\/public\/orders\/track\/([A-Z0-9]{8})\/cancel$/);
  if (cancelMatch && req.method === 'POST') {
    const row = db.prepare('SELECT * FROM orders WHERE code = ?').get(cancelMatch[1]);
    if (!row) return h.sendError(res, 404, 'Order not found'), true;
    // Conditional update avoids racing the store moving the order to "preparing".
    const { changes } = db.prepare(`
      UPDATE orders SET status = 'cancelled', updated_at = datetime('now') WHERE id = ? AND status = ?
    `).run(row.id, CUSTOMER_CANCELLABLE);
    if (!changes) return h.sendError(res, 409, 'Order can no longer be cancelled'), true;
    const updated = db.prepare('SELECT * FROM orders WHERE id = ?').get(row.id);
    const rest = db.prepare('SELECT slug, name_ar, name_en FROM restaurants WHERE id = ?').get(row.restaurant_id);
    return h.sendJson(res, 200, { order: publicOrder(updated, rest) }), true;
  }

  const placeMatch = pathname.match(/^\/api\/public\/orders\/([a-zA-Z0-9_-]+)$/);
  if (placeMatch && req.method === 'POST') {
    if (rateLimited(req.socket.remoteAddress || 'unknown')) return h.sendError(res, 429, 'Too many orders, try again shortly'), true;
    const rest = db.prepare('SELECT * FROM restaurants WHERE slug = ? AND is_active = 1').get(placeMatch[1].toLowerCase());
    if (!rest) return h.sendError(res, 404, 'Menu not found'), true;
    if (!isRestaurantOpen(rest)) return h.sendError(res, 409, 'Closed now'), true;
    const body = await h.readBody(req, 64 * 1024);
    const meta = validateOrderMeta(rest, body);
    if (meta.error) return h.sendError(res, 400, meta.error), true;
    const priced = priceItems(rest.id, body.items);
    if (priced.error) return h.sendError(res, 400, priced.error), true;
    const row = createOrder(rest, meta, priced);
    return h.sendJson(res, 201, { order: publicOrder(row, rest) }), true;
  }
  return false;
}

async function handleAdminOrderRoutes(req, res, url, user, h) {
  const { pathname } = url;
  if (pathname === '/api/admin/orders' && req.method === 'GET') {
    const restId = Number(url.searchParams.get('restaurant_id'));
    if (!h.assertRestaurantAccess(user, restId)) return h.sendError(res, 403, 'Forbidden'), true;
    const onlyActive = url.searchParams.get('scope') === 'active';
    const rows = db.prepare(`
      SELECT * FROM orders WHERE restaurant_id = ? ${onlyActive ? "AND status IN ('new','preparing','ready')" : ''}
      ORDER BY id DESC LIMIT 100
    `).all(restId);
    const orders = rows.map(r => ({ ...publicOrder(r), id: r.id, customer_name: r.customer_name, customer_phone: r.customer_phone, notes: r.notes }));
    return h.sendJson(res, 200, { orders }), true;
  }

  const statusMatch = pathname.match(/^\/api\/admin\/orders\/(\d+)$/);
  if (statusMatch && req.method === 'PATCH') {
    const row = db.prepare('SELECT * FROM orders WHERE id = ?').get(Number(statusMatch[1]));
    if (!row) return h.sendError(res, 404, 'Not found'), true;
    if (!h.assertRestaurantAccess(user, row.restaurant_id)) return h.sendError(res, 403, 'Forbidden'), true;
    const body = await h.readBody(req, 4 * 1024);
    if (!STATUSES.includes(body.status)) return h.sendError(res, 400, 'Invalid status'), true;
    db.prepare("UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?").run(body.status, row.id);
    return h.sendJson(res, 200, { ok: true, status: body.status }), true;
  }
  return false;
}

module.exports = { isOpenAt, isRestaurantOpen, isValidTime, handlePublicOrderRoutes, handleAdminOrderRoutes };
