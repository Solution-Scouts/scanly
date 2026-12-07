const assert = require('assert');
const fs = require('fs');
const os = require('os');
const path = require('path');

const tmpDb = path.join(os.tmpdir(), `scanly-test-${Date.now()}.db`);
process.env.SCANLY_DB = tmpDb;
process.env.PORT = '0';

const { server } = require('../server/server');

async function run() {
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address();
  const base = `http://127.0.0.1:${port}`;

  try {
    // 1. Public directory
    let res = await fetch(`${base}/api/public/restaurants`);
    assert.strictEqual(res.status, 200);
    const dir = await res.json();
    assert.ok(dir.restaurants.length >= 2, 'Expected at least 2 seeded restaurants');

    // 2. Public menu + scan counter
    res = await fetch(`${base}/api/menu/dopabeans`);
    assert.strictEqual(res.status, 200);
    const menu = await res.json();
    assert.strictEqual(menu.restaurant.slug, 'dopabeans');
    assert.ok(menu.categories.length >= 3);
    assert.ok(menu.products.length >= 5);
    assert.ok(menu.restaurant.scan_count >= 1);

    // 3. QR SVG generation
    res = await fetch(`${base}/qr.svg?text=${encodeURIComponent(base + '/m/dopabeans')}`);
    assert.strictEqual(res.status, 200);
    const svg = await res.text();
    assert.ok(svg.startsWith('<svg') && svg.includes('</svg>'));

    // 4. Super Admin login
    res = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'admin', password: 'admin123' }),
    });
    assert.strictEqual(res.status, 200);
    const { token } = await res.json();
    assert.ok(token);

    // 5. Create a new restaurant via Super Admin
    res = await fetch(`${base}/api/super/restaurants`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        name_ar: 'تيست كافيه',
        name_en: 'Test Cafe',
        slug: 'testcafe',
        owner_username: 'testcafe',
        owner_password: '5555',
      }),
    });
    assert.strictEqual(res.status, 201);
    const created = await res.json();
    const restId = created.restaurant.id;

    // 6. Add category & product with variants
    res = await fetch(`${base}/api/admin/restaurant/${restId}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    const restData = await res.json();
    const catId = restData.categories[0].id;

    res = await fetch(`${base}/api/admin/products`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        restaurant_id: restId,
        category_id: catId,
        name_ar: 'لاتيه',
        name_en: 'Latte',
        variants: [
          { label_ar: 'وسط', label_en: 'Medium', price: 70 },
          { label_ar: 'كبير', label_en: 'Large', price: 90 },
        ],
      }),
    });
    assert.strictEqual(res.status, 201);
    const { product } = await res.json();

    // 7. Update price & verify it reflects immediately on the same slug URL
    res = await fetch(`${base}/api/admin/products/${product.id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        variants: [{ label_ar: 'وسط', label_en: 'Medium', price: 80 }],
      }),
    });
    assert.strictEqual(res.status, 200);

    res = await fetch(`${base}/api/menu/testcafe`);
    const updatedMenu = await res.json();
    const updatedProd = updatedMenu.products.find(p => p.id === product.id);
    assert.strictEqual(updatedProd.variants[0].price, 80);

    // 8. Toggle availability
    res = await fetch(`${base}/api/admin/products/${product.id}/toggle`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${token}` },
    });
    assert.strictEqual(res.status, 200);
    const toggled = await res.json();
    assert.strictEqual(toggled.is_available, 0);

    // 9. Multi-tenant isolation: owner of testcafe cannot view super list or another restaurant
    res = await fetch(`${base}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username: 'testcafe', password: '5555' }),
    });
    assert.strictEqual(res.status, 200);
    const { token: ownerToken, user: ownerUser } = await res.json();
    assert.strictEqual(ownerUser.role, 'owner');
    assert.strictEqual(ownerUser.restaurant_id, restId);

    res = await fetch(`${base}/api/super/restaurants`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert.strictEqual(res.status, 403);

    res = await fetch(`${base}/api/admin/restaurant/1`, {
      headers: { Authorization: `Bearer ${ownerToken}` },
    });
    assert.strictEqual(res.status, 403);

    // 10. Checkout settings: order types, Vodafone Cash, InstaPay link (with URL validation)
    res = await fetch(`${base}/api/admin/restaurant/${restId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({
        accept_dine_in: false,
        vodafone_cash: '010 1234 5678',
        accept_vodafone: true,
        instapay_link: 'https://ipn.eg/S/testcafe/instapay/abc',
      }),
    });
    assert.strictEqual(res.status, 200);
    res = await fetch(`${base}/api/menu/testcafe`);
    const checkoutRest = (await res.json()).restaurant;
    assert.strictEqual(checkoutRest.accept_dine_in, 0);
    assert.strictEqual(checkoutRest.accept_pickup, 1);
    assert.strictEqual(checkoutRest.accept_takeaway, 1);
    assert.strictEqual(checkoutRest.vodafone_cash, '01012345678');
    assert.strictEqual(checkoutRest.accept_vodafone, 1);
    assert.strictEqual(checkoutRest.instapay_link, 'https://ipn.eg/S/testcafe/instapay/abc');

    res = await fetch(`${base}/api/admin/restaurant/${restId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${ownerToken}` },
      body: JSON.stringify({ instapay_link: 'javascript:alert(1)' }),
    });
    assert.strictEqual(res.status, 400, 'Non-https InstaPay link must be rejected');

    // 11. Dopa Beans menu importer: maps POS snapshot to Scanly shape
    const { mapDopaMenu, splitVariantLabel } = require('../server/importers/dopa');
    assert.deepStrictEqual(splitVariantLabel('Cheese / جبنة', 'Bagel'), { en: 'Cheese', ar: 'جبنة' });
    assert.deepStrictEqual(splitVariantLabel('عادي', 'Americano'), { en: 'Regular', ar: 'عادي' });
    assert.deepStrictEqual(splitVariantLabel('Latte. M', 'Latte'), { en: 'Medium', ar: 'وسط' });
    assert.deepStrictEqual(splitVariantLabel('cappuccino (L)', 'Cappuccino'), { en: 'Large', ar: 'كبير' });
    assert.deepStrictEqual(splitVariantLabel('Turkish coffee D', 'Turkish coffee'), { en: 'Double', ar: 'دبل' });
    assert.deepStrictEqual(splitVariantLabel('V60 Kenya inoi', 'V60'), { en: 'V60 Kenya inoi', ar: 'V60 Kenya inoi' });
    const mapped = mapDopaMenu({
      categories: [{ id: 1, name: 'Hot Drinks' }],
      products: [{ id: 3, category_id: 1, name: 'Latte', description: 'إسبريسو مع لبن', image: 'https://x/l.webp',
        variants: [{ name: 'Latte. M', price: 100 }], group_ids: [2], out_of_stock: true }],
      groups: [{ id: 2, modifiers: [{ name: 'Full Cream', price: 0 }, { name: 'Oat Milk', price: 25 }] }],
    });
    assert.strictEqual(mapped.length, 1);
    assert.strictEqual(mapped[0].name_ar, 'المشروبات الساخنة');
    const latte = mapped[0].products[0];
    assert.strictEqual(latte.is_available, 0);
    assert.deepStrictEqual(latte.addons, [{ label_ar: 'لبن شوفان', label_en: 'Oat Milk', price: 25 }]);

    console.log('All 11 Scanly integration tests passed!');
  } finally {
    server.close();
    for (const f of [tmpDb, `${tmpDb}-wal`, `${tmpDb}-shm`]) {
      try { fs.unlinkSync(f); } catch {}
    }
  }
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
