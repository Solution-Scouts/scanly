// Maps the Dopa Beans POS public menu snapshot (server/seed/dopabeans-menu.json)
// into Scanly categories/products/variants/addons, and writes it into a restaurant.

const DOPA_COLORS = { primary: '#3D1C12', accent: '#E8833A' };

const CATEGORY_MAP = {
  'Hot Drinks': ['المشروبات الساخنة', '☕'],
  'Cold Drinks': ['المشروبات المثلجة', '🧊'],
  Matcha: ['ماتشا', '🥤'],
  'Bakery & Sandwiches': ['مخبوزات وساندوتشات', '🥐'],
  Frappe: ['فرابيه', '🧊'],
  Mojito: ['موهيتو', '🥤'],
  Refreshing: ['مشروبات منعشة', '🥤'],
  Smoothie: ['سموذي', '🥤'],
  'Non coffee': ['مشروبات بدون قهوة', '☕'],
  V60: ['V60', '☕'],
  Icetea: ['آيس تي', '🧊'],
  Softdrink: ['مشروبات غازية', '🥤'],
  Desert: ['الحلويات', '🍰'],
  additions: ['الإضافات', '✨'],
};

const MODIFIER_AR = {
  'Oat Milk': 'لبن شوفان',
  'Extra Shot': 'شوت إسبريسو إضافي',
  'Extra Milk': 'لبن إضافي',
  Vanilla: 'سيرب فانيليا',
  Caramel: 'سيرب كراميل',
  Hazelnut: 'سيرب بندق',
};

const SIZE_CODES = {
  m: { en: 'Medium', ar: 'وسط' },
  l: { en: 'Large', ar: 'كبير' },
  s: { en: 'Single', ar: 'سنجل' },
  d: { en: 'Double', ar: 'دبل' },
};

const clean = s => String(s || '').replace(/\s+/g, ' ').trim();

/** Turns a POS variant name like "Latte. M" or "Cheese / جبنة" into {en, ar} labels. */
function splitVariantLabel(rawName) {
  const name = clean(rawName);
  if (name.includes(' / ')) {
    const [en, ar] = name.split(' / ').map(clean);
    return { en, ar };
  }
  if (name === 'عادي') return { en: 'Regular', ar: 'عادي' };
  const lower = name.toLowerCase();
  if (lower === 'single') return SIZE_CODES.s;
  if (lower === 'double') return SIZE_CODES.d;
  const size = name.match(/(?:^|[\s.(])([mlsd])\s*\)?$/i);
  if (size) return SIZE_CODES[size[1].toLowerCase()];
  return { en: name, ar: name };
}

function addonsFor(product, groupsById) {
  return (product.group_ids || [])
    .flatMap(gid => (groupsById.get(gid) || { modifiers: [] }).modifiers)
    .filter(m => Number(m.price) > 0)
    .map(m => ({ label_ar: MODIFIER_AR[clean(m.name)] || clean(m.name), label_en: clean(m.name), price: Number(m.price) }));
}

/** Pure mapping: POS snapshot -> [{ name_ar, name_en, icon, products: [...] }] */
function mapDopaMenu(snapshot) {
  const groupsById = new Map((snapshot.groups || []).map(g => [g.id, g]));
  return snapshot.categories.map(cat => {
    const [nameAr, icon] = CATEGORY_MAP[cat.name] || [cat.name, '🍽️'];
    const products = snapshot.products
      .filter(p => p.category_id === cat.id)
      .map(p => ({
        name_ar: clean(p.name),
        name_en: clean(p.name),
        desc_ar: clean(p.description),
        desc_en: '',
        image_url: /^https:\/\//.test(p.image || '') ? p.image : '',
        is_available: p.out_of_stock ? 0 : 1,
        variants: p.variants.map(v => {
          const label = splitVariantLabel(v.name);
          return { label_ar: label.ar, label_en: label.en, price: Number(v.price) };
        }),
        addons: addonsFor(p, groupsById),
      }));
    return { name_ar: nameAr, name_en: clean(cat.name), icon, products };
  }).filter(c => c.products.length);
}

/** Replaces the restaurant's whole menu with the mapped categories, in one transaction. */
function importMenu(db, restaurantId, categories) {
  const insCat = db.prepare('INSERT INTO categories (restaurant_id, name_ar, name_en, icon, sort_order) VALUES (?, ?, ?, ?, ?)');
  const insProd = db.prepare(`INSERT INTO products (restaurant_id, category_id, name_ar, name_en, desc_ar, desc_en, image_url, is_available, sort_order)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`);
  const insVar = db.prepare('INSERT INTO product_variants (product_id, label_ar, label_en, price, sort_order) VALUES (?, ?, ?, ?, ?)');
  const insAddon = db.prepare('INSERT INTO product_addons (product_id, label_ar, label_en, price, sort_order) VALUES (?, ?, ?, ?, ?)');

  db.exec('BEGIN');
  try {
    db.prepare('DELETE FROM categories WHERE restaurant_id = ?').run(restaurantId);
    let productCount = 0;
    categories.forEach((c, ci) => {
      const catId = insCat.run(restaurantId, c.name_ar, c.name_en, c.icon, ci).lastInsertRowid;
      c.products.forEach((p, pi) => {
        const pid = insProd.run(restaurantId, catId, p.name_ar, p.name_en, p.desc_ar, p.desc_en, p.image_url, p.is_available, pi).lastInsertRowid;
        p.variants.forEach((v, vi) => insVar.run(pid, v.label_ar, v.label_en, v.price, vi));
        p.addons.forEach((a, ai) => insAddon.run(pid, a.label_ar, a.label_en, a.price, ai));
        productCount += 1;
      });
    });
    db.prepare("UPDATE restaurants SET primary_color = ?, accent_color = ?, updated_at = datetime('now') WHERE id = ?")
      .run(DOPA_COLORS.primary, DOPA_COLORS.accent, restaurantId);
    db.exec('COMMIT');
    return { categories: categories.length, products: productCount };
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

module.exports = { mapDopaMenu, splitVariantLabel, importMenu, DOPA_COLORS };
