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

    console.log('All 9 Scanly integration tests passed!');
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
