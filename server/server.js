const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const { db, UPLOADS_DIR, hashPassword, verifyPassword } = require('./db');
const { qrSvg } = require('./qr');
const { isRestaurantOpen, isValidTime, handlePublicOrderRoutes, handleAdminOrderRoutes } = require('./orders');
const { getSettings, handlePlatformRoutes } = require('./platform');

const PORT = Number(process.env.PORT || 3500);
const PUBLIC_DIR = path.join(__dirname, '..', 'public');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
};

function sendJson(res, status, data) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(body);
}

function sendError(res, status, message) {
  sendJson(res, status, { error: message });
}

function readBody(req, limitBytes = 5 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > limitBytes) {
        reject(new Error('Payload too large'));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');
      if (!raw) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON'));
      }
    });
    req.on('error', reject);
  });
}

function parseCookies(req) {
  const out = {};
  const raw = req.headers.cookie || '';
  for (const part of raw.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = decodeURIComponent(part.slice(idx + 1).trim());
    }
  }
  return out;
}

function getAuthUser(req) {
  const auth = req.headers.authorization;
  let token = auth && auth.startsWith('Bearer ') ? auth.slice(7).trim() : null;
  if (!token) token = parseCookies(req).scanly_token || null;
  if (!token) return null;

  const row = db.prepare(`
    SELECT u.id, u.username, u.display_name, u.role, u.restaurant_id, s.expires_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
  `).get(token);

  if (!row) return null;
  if (row.expires_at < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  return { ...row, token };
}

function assertRestaurantAccess(user, restaurantId) {
  if (!user) return false;
  if (user.role === 'superadmin') return true;
  return Number(user.restaurant_id) === Number(restaurantId);
}

function getLocalIps() {
  const nets = os.networkInterfaces();
  const ips = [];
  for (const name of Object.keys(nets)) {
    for (const net of nets[name]) {
      if (net.family === 'IPv4' && !net.internal) {
        ips.push(net.address);
      }
    }
  }
  // Prefer 192.168.x.x first
  ips.sort((a, b) => (b.startsWith('192.168.') ? 1 : 0) - (a.startsWith('192.168.') ? 1 : 0));
  return ips;
}

function serveFile(res, filePath) {
  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
      res.end('Not found');
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    res.end(content);
  });
}

function getFullMenuBySlug(slug, incrementScan = false) {
  const rest = db.prepare('SELECT * FROM restaurants WHERE slug = ? AND is_active = 1').get(slug);
  if (!rest) return null;

  if (incrementScan) {
    db.prepare('UPDATE restaurants SET scan_count = scan_count + 1 WHERE id = ?').run(rest.id);
    rest.scan_count += 1;
  }

  const categories = db.prepare(`
    SELECT * FROM categories
    WHERE restaurant_id = ? AND is_active = 1
    ORDER BY sort_order ASC, id ASC
  `).all(rest.id);

  const products = db.prepare(`
    SELECT * FROM products
    WHERE restaurant_id = ?
    ORDER BY sort_order ASC, id ASC
  `).all(rest.id);

  const variants = db.prepare(`
    SELECT pv.* FROM product_variants pv
    JOIN products p ON p.id = pv.product_id
    WHERE p.restaurant_id = ?
    ORDER BY pv.sort_order ASC, pv.id ASC
  `).all(rest.id);

  const addons = db.prepare(`
    SELECT pa.* FROM product_addons pa
    JOIN products p ON p.id = pa.product_id
    WHERE p.restaurant_id = ?
    ORDER BY pa.sort_order ASC, pa.id ASC
  `).all(rest.id);

  const varByProd = new Map();
  for (const v of variants) {
    if (!varByProd.has(v.product_id)) varByProd.set(v.product_id, []);
    varByProd.get(v.product_id).push(v);
  }
  const addonByProd = new Map();
  for (const a of addons) {
    if (!addonByProd.has(a.product_id)) addonByProd.set(a.product_id, []);
    addonByProd.get(a.product_id).push(a);
  }

  const prodsWithVars = products.map(p => ({
    ...p,
    variants: varByProd.get(p.id) || [],
    addons: addonByProd.get(p.id) || [],
  }));

  return { restaurant: { ...rest, is_open: isRestaurantOpen(rest) }, categories, products: prodsWithVars };
}

async function handleApi(req, res, url) {
  const method = req.method;
  const pathname = url.pathname;

  // QR SVG generator
  if (pathname === '/qr.svg' && method === 'GET') {
    const text = url.searchParams.get('text') || 'https://scanly.local';
    const dark = /^#[0-9a-fA-F]{3,8}$/.test(url.searchParams.get('dark') || '') ? url.searchParams.get('dark') : '#111827';
    const light = /^#[0-9a-fA-F]{3,8}$/.test(url.searchParams.get('light') || '') ? url.searchParams.get('light') : '#FFFFFF';
    try {
      const svg = qrSvg(text, { dark, light });
      res.writeHead(200, {
        'Content-Type': 'image/svg+xml; charset=utf-8',
        'Cache-Control': 'public, max-age=3600',
      });
      res.end(svg);
    } catch (e) {
      sendError(res, 400, e.message);
    }
    return;
  }

  // Public directory of active menus
  if (pathname === '/api/public/restaurants' && method === 'GET') {
    const list = db.prepare(`
      SELECT id, slug, name_ar, name_en, tagline_ar, tagline_en, logo_url, primary_color, accent_color
      FROM restaurants
      WHERE is_active = 1
      ORDER BY id ASC
    `).all();
    return sendJson(res, 200, { restaurants: list });
  }

  // Public menu by slug
  const menuMatch = pathname.match(/^\/api\/menu\/([a-zA-Z0-9_-]+)$/);
  if (menuMatch && method === 'GET') {
    const noCount = url.searchParams.get('preview') === '1';
    const data = getFullMenuBySlug(menuMatch[1].toLowerCase(), !noCount);
    if (!data) return sendError(res, 404, 'Menu not found');
    return sendJson(res, 200, data);
  }

  // Public orders: place + track
  const routeHelpers = { readBody, sendJson, sendError, assertRestaurantAccess };
  if (await handlePublicOrderRoutes(req, res, url, routeHelpers)) return;

  // Auth: Login
  if (pathname === '/api/auth/login' && method === 'POST') {
    const body = await readBody(req);
    const username = String(body.username || '').trim().toLowerCase();
    const password = String(body.password || '');
    const user = db.prepare('SELECT * FROM users WHERE LOWER(username) = ?').get(username);
    if (!user || !verifyPassword(password, user.password_hash)) {
      return sendError(res, 401, 'اسم المستخدم أو كلمة المرور غير صحيحة');
    }
    const token = crypto.randomBytes(32).toString('hex');
    const expiresAt = Date.now() + 7 * 24 * 60 * 60 * 1000;
    db.prepare('INSERT INTO sessions (token, user_id, expires_at) VALUES (?, ?, ?)').run(token, user.id, expiresAt);

    res.setHeader('Set-Cookie', `scanly_token=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${7 * 86400}`);
    return sendJson(res, 200, {
      token,
      user: {
        id: user.id,
        username: user.username,
        display_name: user.display_name,
        role: user.role,
        restaurant_id: user.restaurant_id,
      },
    });
  }

  // Auth: Logout
  if (pathname === '/api/auth/logout' && method === 'POST') {
    const user = getAuthUser(req);
    if (user) db.prepare('DELETE FROM sessions WHERE token = ?').run(user.token);
    res.setHeader('Set-Cookie', 'scanly_token=; Path=/; HttpOnly; Max-Age=0');
    return sendJson(res, 200, { ok: true });
  }

  // Auth: Me
  if (pathname === '/api/auth/me' && method === 'GET') {
    const user = getAuthUser(req);
    if (!user) return sendError(res, 401, 'Unauthorized');
    return sendJson(res, 200, {
      user: {
        id: user.id,
        username: user.username,
        display_name: user.display_name,
        role: user.role,
        restaurant_id: user.restaurant_id,
      },
    });
  }

  // --- Protected Admin Routes ---
  const user = getAuthUser(req);
  if (!user) return sendError(res, 401, 'Unauthorized');

  if (await handleAdminOrderRoutes(req, res, url, user, routeHelpers)) return;
  if (await handlePlatformRoutes(req, res, url, user, routeHelpers)) return;

  // Network info for QR links
  if (pathname === '/api/admin/network' && method === 'GET') {
    const { public_url, support_whatsapp } = getSettings();
    return sendJson(res, 200, { ips: getLocalIps(), port: PORT, public_url, support_whatsapp });
  }

  // Image Upload (base64 dataUrl)
  if (pathname === '/api/admin/upload' && method === 'POST') {
    const body = await readBody(req, 4 * 1024 * 1024);
    const dataUrl = String(body.dataUrl || '');
    const m = dataUrl.match(/^data:image\/(png|jpeg|jpg|webp|svg\+xml);base64,([A-Za-z0-9+/=]+)$/);
    if (!m) return sendError(res, 400, 'صيغة الصورة غير مدعومة (PNG, JPG, WEBP, SVG فقط)');
    const ext = m[1] === 'jpeg' ? 'jpg' : m[1] === 'svg+xml' ? 'svg' : m[1];
    const buf = Buffer.from(m[2], 'base64');
    if (buf.length > 3 * 1024 * 1024) return sendError(res, 400, 'حجم الصورة كبير جداً (الحد الأقصى 3 ميجا)');
    const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}.${ext}`;
    fs.writeFileSync(path.join(UPLOADS_DIR, filename), buf);
    return sendJson(res, 200, { url: `/uploads/${filename}` });
  }

  // Super Admin: List & Create Restaurants
  if (pathname === '/api/super/restaurants' && method === 'GET') {
    if (user.role !== 'superadmin') return sendError(res, 403, 'Forbidden');
    const restaurants = db.prepare(`
      SELECT r.*,
        (SELECT COUNT(*) FROM categories c WHERE c.restaurant_id = r.id) AS categories_count,
        (SELECT COUNT(*) FROM products p WHERE p.restaurant_id = r.id) AS products_count,
        (SELECT username FROM users u WHERE u.restaurant_id = r.id AND u.role = 'owner' LIMIT 1) AS owner_username
      FROM restaurants r
      ORDER BY r.id ASC
    `).all();
    return sendJson(res, 200, { restaurants });
  }

  if (pathname === '/api/super/restaurants' && method === 'POST') {
    if (user.role !== 'superadmin') return sendError(res, 403, 'Forbidden');
    const body = await readBody(req);
    const slug = String(body.slug || '').trim().toLowerCase().replace(/[^a-z0-9_-]/g, '');
    const nameAr = String(body.name_ar || '').trim();
    const nameEn = String(body.name_en || nameAr).trim();
    const ownerUser = String(body.owner_username || slug).trim().toLowerCase();
    const ownerPass = String(body.owner_password || '1234').trim();

    if (!slug || !nameAr) return sendError(res, 400, 'الاسم والرابط (slug) مطلوبان');
    if (db.prepare('SELECT id FROM restaurants WHERE slug = ?').get(slug)) {
      return sendError(res, 409, 'هذا الرابط (slug) مستخدم بالفعل');
    }
    if (db.prepare('SELECT id FROM users WHERE LOWER(username) = ?').get(ownerUser)) {
      return sendError(res, 409, 'اسم مستخدم الأدمن مستخدم بالفعل');
    }

    const defaults = getSettings();
    db.exec('BEGIN');
    try {
      const restId = db.prepare(`
        INSERT INTO restaurants (slug, name_ar, name_en, tagline_ar, tagline_en, primary_color, accent_color, whatsapp, currency_ar, currency_en)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        slug,
        nameAr,
        nameEn,
        String(body.tagline_ar || ''),
        String(body.tagline_en || ''),
        String(body.primary_color || defaults.default_primary),
        String(body.accent_color || defaults.default_accent),
        String(body.whatsapp || ''),
        defaults.default_currency_ar,
        defaults.default_currency_en
      ).lastInsertRowid;

      db.prepare(`
        INSERT INTO users (username, password_hash, display_name, role, restaurant_id)
        VALUES (?, ?, ?, 'owner', ?)
      `).run(ownerUser, hashPassword(ownerPass), `أدمن ${nameAr}`, restId);

      // Default starter category
      db.prepare('INSERT INTO categories (restaurant_id, name_ar, name_en, icon, sort_order) VALUES (?, ?, ?, ?, 1)')
        .run(restId, 'الأصناف الرئيسية', 'Main Menu', '🍽️');

      db.exec('COMMIT');
      const created = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(restId);
      return sendJson(res, 201, { restaurant: created, owner_username: ownerUser });
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }

  const superRestMatch = pathname.match(/^\/api\/super\/restaurants\/(\d+)$/);
  if (superRestMatch && method === 'DELETE') {
    if (user.role !== 'superadmin') return sendError(res, 403, 'Forbidden');
    const id = Number(superRestMatch[1]);
    db.prepare('DELETE FROM restaurants WHERE id = ?').run(id);
    return sendJson(res, 200, { ok: true });
  }

  // Restaurant Settings + Full Admin Data
  const restMatch = pathname.match(/^\/api\/admin\/restaurant\/(\d+)$/);
  if (restMatch) {
    const restId = Number(restMatch[1]);
    if (!assertRestaurantAccess(user, restId)) return sendError(res, 403, 'Forbidden');

    if (method === 'GET') {
      const restaurant = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(restId);
      if (!restaurant) return sendError(res, 404, 'Not found');
      const categories = db.prepare('SELECT * FROM categories WHERE restaurant_id = ? ORDER BY sort_order ASC, id ASC').all(restId);
      const products = db.prepare('SELECT * FROM products WHERE restaurant_id = ? ORDER BY sort_order ASC, id ASC').all(restId);
      const variants = db.prepare(`
        SELECT pv.* FROM product_variants pv
        JOIN products p ON p.id = pv.product_id
        WHERE p.restaurant_id = ?
        ORDER BY pv.sort_order ASC, pv.id ASC
      `).all(restId);
      const addons = db.prepare(`
        SELECT pa.* FROM product_addons pa
        JOIN products p ON p.id = pa.product_id
        WHERE p.restaurant_id = ?
        ORDER BY pa.sort_order ASC, pa.id ASC
      `).all(restId);
      const varMap = new Map();
      for (const v of variants) {
        if (!varMap.has(v.product_id)) varMap.set(v.product_id, []);
        varMap.get(v.product_id).push(v);
      }
      const addonMap = new Map();
      for (const a of addons) {
        if (!addonMap.has(a.product_id)) addonMap.set(a.product_id, []);
        addonMap.get(a.product_id).push(a);
      }
      return sendJson(res, 200, {
        restaurant,
        categories,
        products: products.map(p => ({ ...p, variants: varMap.get(p.id) || [], addons: addonMap.get(p.id) || [] })),
      });
    }

    if (method === 'PUT') {
      const body = await readBody(req);
      const cur = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(restId);
      if (!cur) return sendError(res, 404, 'Not found');

      const instapayLink = body.instapay_link !== undefined ? String(body.instapay_link || '').trim() : cur.instapay_link;
      if (instapayLink && !/^https:\/\/[^\s"'<>]+$/i.test(instapayLink)) {
        return sendError(res, 400, 'InstaPay link must start with https://');
      }
      const openTime = body.open_time !== undefined ? String(body.open_time || '').trim() : (cur.open_time || '');
      const closeTime = body.close_time !== undefined ? String(body.close_time || '').trim() : (cur.close_time || '');
      if (!isValidTime(openTime) || !isValidTime(closeTime)) return sendError(res, 400, 'Invalid opening hours (HH:MM)');
      const flag = (key) => (body[key] !== undefined ? (body[key] ? 1 : 0) : cur[key]);
      const vodafoneCash = body.vodafone_cash !== undefined
        ? String(body.vodafone_cash || '').replace(/[^0-9+]/g, '').slice(0, 20)
        : cur.vodafone_cash;
      db.prepare(`
        UPDATE restaurants SET
          instapay_link = ?, vodafone_cash = ?, accept_vodafone = ?,
          accept_pickup = ?, accept_takeaway = ?, accept_dine_in = ?,
          open_time = ?, close_time = ?
        WHERE id = ?
      `).run(
        instapayLink,
        vodafoneCash,
        flag('accept_vodafone'),
        flag('accept_pickup'),
        flag('accept_takeaway'),
        flag('accept_dine_in'),
        openTime,
        closeTime,
        restId
      );

      db.prepare(`
        UPDATE restaurants SET
          name_ar = ?, name_en = ?, tagline_ar = ?, tagline_en = ?,
          logo_url = ?, cover_url = ?, primary_color = ?, accent_color = ?,
          currency_ar = ?, currency_en = ?, whatsapp = ?, whatsapp_enabled = ?,
          instapay_handle = ?, accept_cash = ?, accept_instapay = ?,
          wifi_name = ?, wifi_pass = ?, address_ar = ?, address_en = ?,
          is_active = ?, updated_at = datetime('now')
        WHERE id = ?
      `).run(
        body.name_ar ?? cur.name_ar,
        body.name_en ?? cur.name_en,
        body.tagline_ar ?? cur.tagline_ar,
        body.tagline_en ?? cur.tagline_en,
        body.logo_url ?? cur.logo_url,
        body.cover_url ?? cur.cover_url,
        body.primary_color ?? cur.primary_color,
        body.accent_color ?? cur.accent_color,
        body.currency_ar ?? cur.currency_ar,
        body.currency_en ?? cur.currency_en,
        body.whatsapp ?? cur.whatsapp,
        body.whatsapp_enabled !== undefined ? (body.whatsapp_enabled ? 1 : 0) : cur.whatsapp_enabled,
        body.instapay_handle ?? cur.instapay_handle,
        body.accept_cash !== undefined ? (body.accept_cash ? 1 : 0) : cur.accept_cash,
        body.accept_instapay !== undefined ? (body.accept_instapay ? 1 : 0) : cur.accept_instapay,
        body.wifi_name ?? cur.wifi_name,
        body.wifi_pass ?? cur.wifi_pass,
        body.address_ar ?? cur.address_ar,
        body.address_en ?? cur.address_en,
        body.is_active !== undefined ? (body.is_active ? 1 : 0) : cur.is_active,
        restId
      );
      const updated = db.prepare('SELECT * FROM restaurants WHERE id = ?').get(restId);
      return sendJson(res, 200, { restaurant: updated });
    }
  }

  // Categories CRUD
  if (pathname === '/api/admin/categories' && method === 'POST') {
    const body = await readBody(req);
    const restId = Number(body.restaurant_id);
    if (!assertRestaurantAccess(user, restId)) return sendError(res, 403, 'Forbidden');
    const nameAr = String(body.name_ar || '').trim();
    const nameEn = String(body.name_en || nameAr).trim();
    if (!nameAr) return sendError(res, 400, 'اسم التصنيف مطلوب');
    const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM categories WHERE restaurant_id = ?').get(restId).m;
    const id = db.prepare(`
      INSERT INTO categories (restaurant_id, name_ar, name_en, icon, sort_order, is_active)
      VALUES (?, ?, ?, ?, ?, 1)
    `).run(restId, nameAr, nameEn, String(body.icon || '🍽️'), Number(body.sort_order ?? maxOrder + 1)).lastInsertRowid;
    return sendJson(res, 201, { category: db.prepare('SELECT * FROM categories WHERE id = ?').get(id) });
  }

  const catMatch = pathname.match(/^\/api\/admin\/categories\/(\d+)$/);
  if (catMatch) {
    const catId = Number(catMatch[1]);
    const cat = db.prepare('SELECT * FROM categories WHERE id = ?').get(catId);
    if (!cat) return sendError(res, 404, 'Not found');
    if (!assertRestaurantAccess(user, cat.restaurant_id)) return sendError(res, 403, 'Forbidden');

    if (method === 'PUT') {
      const body = await readBody(req);
      db.prepare(`
        UPDATE categories SET name_ar = ?, name_en = ?, icon = ?, sort_order = ?, is_active = ? WHERE id = ?
      `).run(
        body.name_ar ?? cat.name_ar,
        body.name_en ?? cat.name_en,
        body.icon ?? cat.icon,
        body.sort_order ?? cat.sort_order,
        body.is_active !== undefined ? (body.is_active ? 1 : 0) : cat.is_active,
        catId
      );
      return sendJson(res, 200, { category: db.prepare('SELECT * FROM categories WHERE id = ?').get(catId) });
    }
    if (method === 'DELETE') {
      db.prepare('DELETE FROM categories WHERE id = ?').run(catId);
      return sendJson(res, 200, { ok: true });
    }
  }

  // Products CRUD
  if (pathname === '/api/admin/products' && method === 'POST') {
    const body = await readBody(req);
    const restId = Number(body.restaurant_id);
    const catId = Number(body.category_id);
    if (!assertRestaurantAccess(user, restId)) return sendError(res, 403, 'Forbidden');
    const nameAr = String(body.name_ar || '').trim();
    const nameEn = String(body.name_en || nameAr).trim();
    if (!nameAr || !catId) return sendError(res, 400, 'اسم المنتج والتصنيف مطلوبان');

    const variants = Array.isArray(body.variants) && body.variants.length
      ? body.variants
      : [{ label_ar: 'عادي', label_en: 'Standard', price: Number(body.price || 0) }];

    db.exec('BEGIN');
    try {
      const maxOrder = db.prepare('SELECT COALESCE(MAX(sort_order), 0) AS m FROM products WHERE category_id = ?').get(catId).m;
      const pid = db.prepare(`
        INSERT INTO products (restaurant_id, category_id, name_ar, name_en, desc_ar, desc_en, image_url, badge, is_available, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(
        restId, catId, nameAr, nameEn,
        String(body.desc_ar || ''), String(body.desc_en || ''),
        String(body.image_url || ''), String(body.badge || ''),
        body.is_available !== undefined ? (body.is_available ? 1 : 0) : 1,
        Number(body.sort_order ?? maxOrder + 1)
      ).lastInsertRowid;

      const insVar = db.prepare('INSERT INTO product_variants (product_id, label_ar, label_en, price, sort_order) VALUES (?, ?, ?, ?, ?)');
      variants.forEach((v, idx) => {
        insVar.run(pid, String(v.label_ar || 'عادي'), String(v.label_en || v.label_ar || 'Standard'), Number(v.price || 0), idx + 1);
      });
      if (Array.isArray(body.addons) && body.addons.length) {
        const insAddon = db.prepare('INSERT INTO product_addons (product_id, label_ar, label_en, price, sort_order) VALUES (?, ?, ?, ?, ?)');
        body.addons.forEach((a, idx) => {
          const lAr = String(a.label_ar || '').trim();
          if (!lAr) return;
          insAddon.run(pid, lAr, String(a.label_en || lAr), Number(a.price || 0), idx + 1);
        });
      }
      db.exec('COMMIT');

      const prod = db.prepare('SELECT * FROM products WHERE id = ?').get(pid);
      const pVars = db.prepare('SELECT * FROM product_variants WHERE product_id = ? ORDER BY sort_order ASC').all(pid);
      const pAddons = db.prepare('SELECT * FROM product_addons WHERE product_id = ? ORDER BY sort_order ASC').all(pid);
      return sendJson(res, 201, { product: { ...prod, variants: pVars, addons: pAddons } });
    } catch (e) {
      db.exec('ROLLBACK');
      throw e;
    }
  }

  const prodToggleMatch = pathname.match(/^\/api\/admin\/products\/(\d+)\/toggle$/);
  if (prodToggleMatch && method === 'PATCH') {
    const pid = Number(prodToggleMatch[1]);
    const prod = db.prepare('SELECT * FROM products WHERE id = ?').get(pid);
    if (!prod) return sendError(res, 404, 'Not found');
    if (!assertRestaurantAccess(user, prod.restaurant_id)) return sendError(res, 403, 'Forbidden');
    const next = prod.is_available ? 0 : 1;
    db.prepare("UPDATE products SET is_available = ?, updated_at = datetime('now') WHERE id = ?").run(next, pid);
    return sendJson(res, 200, { is_available: next });
  }

  const prodMatch = pathname.match(/^\/api\/admin\/products\/(\d+)$/);
  if (prodMatch) {
    const pid = Number(prodMatch[1]);
    const prod = db.prepare('SELECT * FROM products WHERE id = ?').get(pid);
    if (!prod) return sendError(res, 404, 'Not found');
    if (!assertRestaurantAccess(user, prod.restaurant_id)) return sendError(res, 403, 'Forbidden');

    if (method === 'PUT') {
      const body = await readBody(req);
      db.exec('BEGIN');
      try {
        db.prepare(`
          UPDATE products SET
            category_id = ?, name_ar = ?, name_en = ?, desc_ar = ?, desc_en = ?,
            image_url = ?, badge = ?, is_available = ?, sort_order = ?, updated_at = datetime('now')
          WHERE id = ?
        `).run(
          Number(body.category_id ?? prod.category_id),
          body.name_ar ?? prod.name_ar,
          body.name_en ?? prod.name_en,
          body.desc_ar ?? prod.desc_ar,
          body.desc_en ?? prod.desc_en,
          body.image_url ?? prod.image_url,
          body.badge ?? prod.badge,
          body.is_available !== undefined ? (body.is_available ? 1 : 0) : prod.is_available,
          Number(body.sort_order ?? prod.sort_order),
          pid
        );

        if (Array.isArray(body.variants) && body.variants.length) {
          db.prepare('DELETE FROM product_variants WHERE product_id = ?').run(pid);
          const insVar = db.prepare('INSERT INTO product_variants (product_id, label_ar, label_en, price, sort_order) VALUES (?, ?, ?, ?, ?)');
          body.variants.forEach((v, idx) => {
            insVar.run(pid, String(v.label_ar || 'عادي'), String(v.label_en || v.label_ar || 'Standard'), Number(v.price || 0), idx + 1);
          });
        }
        if (Array.isArray(body.addons)) {
          db.prepare('DELETE FROM product_addons WHERE product_id = ?').run(pid);
          const insAddon = db.prepare('INSERT INTO product_addons (product_id, label_ar, label_en, price, sort_order) VALUES (?, ?, ?, ?, ?)');
          body.addons.forEach((a, idx) => {
            const lAr = String(a.label_ar || '').trim();
            if (!lAr) return;
            insAddon.run(pid, lAr, String(a.label_en || lAr), Number(a.price || 0), idx + 1);
          });
        }
        db.exec('COMMIT');

        const updated = db.prepare('SELECT * FROM products WHERE id = ?').get(pid);
        const pVars = db.prepare('SELECT * FROM product_variants WHERE product_id = ? ORDER BY sort_order ASC').all(pid);
        const pAddons = db.prepare('SELECT * FROM product_addons WHERE product_id = ? ORDER BY sort_order ASC').all(pid);
        return sendJson(res, 200, { product: { ...updated, variants: pVars, addons: pAddons } });
      } catch (e) {
        db.exec('ROLLBACK');
        throw e;
      }
    }

    if (method === 'DELETE') {
      db.prepare('DELETE FROM products WHERE id = ?').run(pid);
      return sendJson(res, 200, { ok: true });
    }
  }

  return sendError(res, 404, 'API route not found');
}

const server = http.createServer(async (req, res) => {
  try {
    const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
    const pathname = url.pathname;

    if (pathname.startsWith('/api/') || pathname === '/qr.svg') {
      await handleApi(req, res, url);
      return;
    }

    if (pathname.startsWith('/uploads/')) {
      const safeName = path.basename(pathname);
      return serveFile(res, path.join(UPLOADS_DIR, safeName));
    }

    // SPA routes
    if (pathname === '/' || pathname === '/index.html') {
      res.writeHead(302, { Location: '/admin' });
      res.end();
      return;
    }
    if (pathname.startsWith('/m/')) {
      return serveFile(res, path.join(PUBLIC_DIR, 'menu.html'));
    }
    if (pathname === '/admin' || pathname.startsWith('/admin/')) {
      return serveFile(res, path.join(PUBLIC_DIR, 'admin.html'));
    }

    // Static assets in public/
    const relPath = path.normalize(pathname).replace(/^(\.\.[/\\])+/, '');
    const fullPath = path.join(PUBLIC_DIR, relPath);
    if (fullPath.startsWith(PUBLIC_DIR) && fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
      return serveFile(res, fullPath);
    }

    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not found');
  } catch (err) {
    console.error('Server error:', err);
    sendError(res, 500, 'Internal server error');
  }
});

if (require.main === module) {
  server.listen(PORT, '0.0.0.0', () => {
    const ips = getLocalIps();
    console.log(`\n  Scanly is running!`);
    console.log(`  Local:   http://localhost:${PORT}`);
    if (ips.length) console.log(`  Wi-Fi:   http://${ips[0]}:${PORT}`);
    console.log(`  Admin:   http://localhost:${PORT}/admin`);
    console.log(`  Demo:    http://localhost:${PORT}/m/dopabeans\n`);
  });
}

module.exports = { server };
