const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const DATA_DIR = path.join(__dirname, '..', 'data');
const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
fs.mkdirSync(DATA_DIR, { recursive: true });
fs.mkdirSync(UPLOADS_DIR, { recursive: true });

const DB_PATH = process.env.SCANLY_DB || path.join(DATA_DIR, 'scanly.db');
const db = new DatabaseSync(DB_PATH);

db.exec('PRAGMA journal_mode = WAL;');
db.exec('PRAGMA foreign_keys = ON;');

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
}

function verifyPassword(password, stored) {
  if (!stored || !stored.includes(':')) return false;
  const [salt, hash] = stored.split(':');
  const test = crypto.scryptSync(String(password), salt, 64);
  const orig = Buffer.from(hash, 'hex');
  return orig.length === test.length && crypto.timingSafeEqual(orig, test);
}

db.exec(`
  CREATE TABLE IF NOT EXISTS restaurants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug TEXT NOT NULL UNIQUE,
    name_ar TEXT NOT NULL,
    name_en TEXT NOT NULL,
    tagline_ar TEXT DEFAULT '',
    tagline_en TEXT DEFAULT '',
    logo_url TEXT DEFAULT '',
    cover_url TEXT DEFAULT '',
    primary_color TEXT DEFAULT '#1E293B',
    accent_color TEXT DEFAULT '#D97706',
    currency_ar TEXT DEFAULT 'ج.م',
    currency_en TEXT DEFAULT 'EGP',
    whatsapp TEXT DEFAULT '',
    whatsapp_enabled INTEGER DEFAULT 1,
    instapay_handle TEXT DEFAULT '',
    accept_cash INTEGER DEFAULT 1,
    accept_instapay INTEGER DEFAULT 1,
    wifi_name TEXT DEFAULT '',
    wifi_pass TEXT DEFAULT '',
    address_ar TEXT DEFAULT '',
    address_en TEXT DEFAULT '',
    scan_count INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1,
    created_at TEXT DEFAULT (datetime('now')),
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    display_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('superadmin', 'owner')),
    restaurant_id INTEGER REFERENCES restaurants(id) ON DELETE CASCADE,
    created_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    expires_at INTEGER NOT NULL
  );

  CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    restaurant_id INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    name_ar TEXT NOT NULL,
    name_en TEXT NOT NULL,
    icon TEXT DEFAULT '🍽️',
    sort_order INTEGER DEFAULT 0,
    is_active INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    restaurant_id INTEGER NOT NULL REFERENCES restaurants(id) ON DELETE CASCADE,
    category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE CASCADE,
    name_ar TEXT NOT NULL,
    name_en TEXT NOT NULL,
    desc_ar TEXT DEFAULT '',
    desc_en TEXT DEFAULT '',
    image_url TEXT DEFAULT '',
    badge TEXT DEFAULT '',
    is_available INTEGER DEFAULT 1,
    sort_order INTEGER DEFAULT 0,
    updated_at TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS product_variants (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    label_ar TEXT NOT NULL,
    label_en TEXT NOT NULL,
    price REAL NOT NULL DEFAULT 0,
    sort_order INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS product_addons (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product_id INTEGER NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    label_ar TEXT NOT NULL,
    label_en TEXT NOT NULL,
    price REAL NOT NULL DEFAULT 0,
    sort_order INTEGER DEFAULT 0
  );
`);

// Safe schema migration for existing DBs
const restCols = new Set(db.prepare('PRAGMA table_info(restaurants)').all().map(c => c.name));
if (!restCols.has('instapay_handle')) db.exec("ALTER TABLE restaurants ADD COLUMN instapay_handle TEXT DEFAULT ''");
if (!restCols.has('accept_cash')) db.exec('ALTER TABLE restaurants ADD COLUMN accept_cash INTEGER DEFAULT 1');
if (!restCols.has('accept_instapay')) db.exec('ALTER TABLE restaurants ADD COLUMN accept_instapay INTEGER DEFAULT 1');
const CHECKOUT_COLUMNS = {
  instapay_link: "TEXT DEFAULT ''",
  vodafone_cash: "TEXT DEFAULT ''",
  accept_vodafone: 'INTEGER DEFAULT 0',
  accept_pickup: 'INTEGER DEFAULT 1',
  accept_takeaway: 'INTEGER DEFAULT 1',
  accept_dine_in: 'INTEGER DEFAULT 1',
  open_time: "TEXT DEFAULT ''",
  close_time: "TEXT DEFAULT ''",
};
for (const [col, def] of Object.entries(CHECKOUT_COLUMNS)) {
  if (!restCols.has(col)) db.exec(`ALTER TABLE restaurants ADD COLUMN ${col} ${def}`);
}

function seedIfEmpty() {
  const count = db.prepare('SELECT COUNT(*) AS c FROM users').get().c;
  if (count > 0) return;

  const insertUser = db.prepare(
    'INSERT INTO users (username, password_hash, display_name, role, restaurant_id) VALUES (?, ?, ?, ?, ?)'
  );
  insertUser.run('admin', hashPassword('admin123'), 'مدير المنصة (Super Admin)', 'superadmin', null);

  const insertRest = db.prepare(`
    INSERT INTO restaurants (
      slug, name_ar, name_en, tagline_ar, tagline_en, logo_url, primary_color, accent_color,
      currency_ar, currency_en, whatsapp, whatsapp_enabled, wifi_name, wifi_pass, address_ar, address_en
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertCat = db.prepare(
    'INSERT INTO categories (restaurant_id, name_ar, name_en, icon, sort_order) VALUES (?, ?, ?, ?, ?)'
  );
  const insertProd = db.prepare(
    'INSERT INTO products (restaurant_id, category_id, name_ar, name_en, desc_ar, desc_en, badge, is_available, sort_order) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)'
  );
  const insertVar = db.prepare(
    'INSERT INTO product_variants (product_id, label_ar, label_en, price, sort_order) VALUES (?, ?, ?, ?, ?)'
  );

  // --- Demo 1: Dopa Beans Cafe ---
  const r1 = insertRest.run(
    'dopabeans',
    'Dopa Beans',
    'Dopa Beans',
    'اختار ← ابعت ← واستمتع بطلبك',
    'Pick ← Send ← Enjoy your order',
    '/img/dopabeans/logo-word.svg',
    '#3D1C12',
    '#E8833A',
    'ج.م',
    'EGP',
    '201000000001',
    1,
    'DopaBeans_Guest',
    'coffee2026',
    'المعادي، شارع 9، القاهرة',
    'Street 9, Maadi, Cairo'
  ).lastInsertRowid;

  insertUser.run('dopabeans', hashPassword('1234'), 'أدمن دوبا بينز', 'owner', r1);

  const c1_hot = insertCat.run(r1, 'القهوة الساخنة', 'Hot Coffee', '☕', 1).lastInsertRowid;
  const c1_ice = insertCat.run(r1, 'المشروبات المثلجة', 'Iced Drinks', '🧊', 2).lastInsertRowid;
  const c1_des = insertCat.run(r1, 'الحلويات والمخبوزات', 'Desserts & Bakery', '🥐', 3).lastInsertRowid;

  const addProd = (restId, catId, ar, en, dAr, dEn, badge, avail, order, variants) => {
    const pid = insertProd.run(restId, catId, ar, en, dAr, dEn, badge, avail, order).lastInsertRowid;
    variants.forEach((v, idx) => insertVar.run(pid, v[0], v[1], v[2], idx + 1));
  };

  addProd(r1, c1_hot, 'إسبريسو دبل', 'Double Espresso', 'جرعة إسبريسو مركزة من حبوب أرابيكا 100%', 'Rich double shot of 100% Arabica beans', '', 1, 1, [
    ['عادي', 'Standard', 55]
  ]);
  addProd(r1, c1_hot, 'سبانيش لاتيه ساخن', 'Hot Spanish Latte', 'إسبريسو مع حليب مبخر وحليب مكثف محلى', 'Espresso with steamed milk and condensed milk', 'popular', 1, 2, [
    ['وسط', 'Medium', 85],
    ['كبير', 'Large', 105]
  ]);
  addProd(r1, c1_hot, 'فلات وايت', 'Flat White', 'دبل شوت إسبريسو مع رغوة حليب ناعمة', 'Double espresso with velvety microfoam', '', 1, 3, [
    ['عادي', 'Standard', 75]
  ]);

  addProd(r1, c1_ice, 'آيس سبانيش لاتيه', 'Iced Spanish Latte', 'أكثر مشروباتنا طلباً — بارد ومنعش', 'Our #1 bestseller — cold and creamy', 'popular', 1, 1, [
    ['وسط', 'Medium', 95],
    ['كبير', 'Large', 115]
  ]);
  addProd(r1, c1_ice, 'آيس كراميل ماكياتو', 'Iced Caramel Macchiato', 'طبقات حليب بارد وإسبريسو وصوص كراميل', 'Layered cold milk, espresso & caramel drizzle', 'new', 1, 2, [
    ['وسط', 'Medium', 95],
    ['كبير', 'Large', 115]
  ]);
  addProd(r1, c1_ice, 'ماتشا لاتيه مثلج', 'Iced Matcha Latte', 'ماتشا يابانية فاخرة مع حليب بارد', 'Ceremonial Japanese matcha with cold milk', '', 0, 3, [
    ['وسط', 'Medium', 110]
  ]);

  addProd(r1, c1_des, 'سان سيباستيان تشيز كيك', 'San Sebastian Cheesecake', 'تشيز كيك إسبانية مخبوزة مع صوص شوكولاتة بلجيكية', 'Burnt Basque cheesecake with Belgian chocolate sauce', 'popular', 1, 1, [
    ['قطعة', 'Slice', 130]
  ]);
  addProd(r1, c1_des, 'كرواسون زبدة فرنسي', 'French Butter Croissant', 'مقرمش من الخارج وهش من الداخل بالزبدة الطبيعية', 'Flaky golden croissant made with pure butter', '', 1, 2, [
    ['سادة', 'Plain', 65],
    ['شوكولاتة', 'Chocolate', 80]
  ]);

  // --- Demo 2: Al-Sham Grill ---
  const r2 = insertRest.run(
    'alsham',
    'مشويات الشام',
    'Al-Sham Grill',
    'أصل المشويات والشاورما على الفحم',
    'Authentic Charcoal Grill & Shawarma',
    '',
    '#14532D',
    '#EA580C',
    'ج.م',
    'EGP',
    '201000000002',
    1,
    'AlSham_WiFi',
    'sham2026',
    'مدينة نصر، عباس العقاد',
    'Abbas El-Akkad, Nasr City'
  ).lastInsertRowid;

  insertUser.run('alsham', hashPassword('1234'), 'أدمن مشويات الشام', 'owner', r2);

  const c2_grill = insertCat.run(r2, 'المشويات على الفحم', 'Charcoal Grills', '🔥', 1).lastInsertRowid;
  const c2_shaw = insertCat.run(r2, 'ساندوتشات الشاورما', 'Shawarma', '🌯', 2).lastInsertRowid;
  const c2_drinks = insertCat.run(r2, 'المشروبات', 'Beverages', '🥤', 3).lastInsertRowid;

  addProd(r2, c2_grill, 'مشكل مشويات الشام', 'Al-Sham Mixed Grill', 'كباب وكفتة وشيش طاووق مع أرز بسمتي وسلطات', 'Kebab, Kofta & Shish Tawook with basmati rice & salads', 'popular', 1, 1, [
    ['ربع كيلو', '250g', 220],
    ['نصف كيلو', '500g', 410],
    ['كيلو', '1 Kg', 790]
  ]);
  addProd(r2, c2_grill, 'كفتة ضاني على الفحم', 'Charcoal Lamb Kofta', 'لحم ضاني طازج متبل ومشوي على الفحم', 'Fresh spiced lamb kofta grilled over charcoal', '', 1, 2, [
    ['ربع كيلو', '250g', 195],
    ['نصف كيلو', '500g', 370]
  ]);

  addProd(r2, c2_shaw, 'شاورما لحم سوري', 'Syrian Beef Shawarma', 'خبز صاج محمص مع تومية ومخلل', 'Toasted saj bread with garlic sauce & pickles', 'popular', 1, 1, [
    ['عادي', 'Regular', 95],
    ['دبل', 'Double', 135],
    ['وجبة عربي', 'Arabic Meal', 165]
  ]);
  addProd(r2, c2_shaw, 'شاورما فراخ سبايسي', 'Spicy Chicken Shawarma', 'صدور دجاج متبلة بخلطة حارة خاصة', 'Marinated chicken breast with signature spicy sauce', 'spicy', 1, 2, [
    ['عادي', 'Regular', 85],
    ['دبل', 'Double', 120]
  ]);

  addProd(r2, c2_drinks, 'عيران لبن مثلج', 'Chilled Ayran', 'لبن زبادي مخفوق منعش', 'Refreshing salted yogurt drink', '', 1, 1, [
    ['كوب', 'Cup', 35]
  ]);
}

seedIfEmpty();

// Ensure existing dopabeans demo has the Dopa Beans wordmark & colors if still uncustomized
db.prepare(`
  UPDATE restaurants
  SET logo_url = '/img/dopabeans/logo-word.svg',
      accent_color = '#E8833A',
      name_ar = 'Dopa Beans',
      name_en = 'Dopa Beans',
      tagline_ar = 'اختار ← ابعت ← واستمتع بطلبك',
      tagline_en = 'Pick ← Send ← Enjoy your order'
  WHERE slug = 'dopabeans' AND logo_url = ''
`).run();

// Seed sample add-ons on Dopa Beans coffee drinks if none exist yet
if (db.prepare('SELECT COUNT(*) AS c FROM product_addons').get().c === 0) {
  const dopaDrinks = db.prepare(`
    SELECT p.id FROM products p
    JOIN restaurants r ON r.id = p.restaurant_id
    WHERE r.slug = 'dopabeans' AND (p.name_en LIKE '%Latte%' OR p.name_en LIKE '%Macchiato%')
  `).all();
  const insAddon = db.prepare('INSERT INTO product_addons (product_id, label_ar, label_en, price, sort_order) VALUES (?, ?, ?, ?, ?)');
  const sampleAddons = [
    ['إكسترا شوت إسبريسو', 'Extra Espresso Shot', 20],
    ['حليب شوفان', 'Oat Milk', 25],
    ['صوص كراميل', 'Caramel Drizzle', 15],
    ['بدون سكر', 'Sugar Free', 0],
  ];
  for (const row of dopaDrinks) {
    sampleAddons.forEach((a, idx) => insAddon.run(row.id, a[0], a[1], a[2], idx + 1));
  }
}

// Also ensure Al-Sham demo products have sample add-ons if none exist for alsham yet
const alshamAddonsCount = db.prepare(`
  SELECT COUNT(*) AS c FROM product_addons pa
  JOIN products p ON p.id = pa.product_id
  JOIN restaurants r ON r.id = p.restaurant_id
  WHERE r.slug = 'alsham'
`).get().c;
if (alshamAddonsCount === 0) {
  const shamItems = db.prepare(`
    SELECT p.id FROM products p
    JOIN restaurants r ON r.id = p.restaurant_id
    WHERE r.slug = 'alsham' AND (p.name_en LIKE '%Grill%' OR p.name_en LIKE '%Kofta%' OR p.name_en LIKE '%Shawarma%')
  `).all();
  const insAddon = db.prepare('INSERT INTO product_addons (product_id, label_ar, label_en, price, sort_order) VALUES (?, ?, ?, ?, ?)');
  const shamAddons = [
    ['تومية إضافية', 'Extra Garlic Sauce', 10],
    ['طحينة إضافية', 'Extra Tahini', 10],
    ['بطاطس محمرة', 'French Fries', 30],
    ['بدون مخلل', 'No Pickles', 0],
  ];
  for (const row of shamItems) {
    shamAddons.forEach((a, idx) => insAddon.run(row.id, a[0], a[1], a[2], idx + 1));
  }
}

// Ensure demo restaurants have a sample InstaPay number if still empty (editable from Admin)
db.prepare("UPDATE restaurants SET instapay_handle = '01000000001' WHERE slug = 'dopabeans' AND (instapay_handle IS NULL OR instapay_handle = '')").run();
db.prepare("UPDATE restaurants SET instapay_handle = '01000000002' WHERE slug = 'alsham' AND (instapay_handle IS NULL OR instapay_handle = '')").run();
db.prepare("UPDATE restaurants SET vodafone_cash = '01000000003', accept_vodafone = 1 WHERE slug = 'dopabeans' AND (vodafone_cash IS NULL OR vodafone_cash = '')").run();

module.exports = { db, UPLOADS_DIR, hashPassword, verifyPassword };
