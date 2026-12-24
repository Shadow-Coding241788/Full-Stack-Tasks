import assert from 'node:assert/strict';

const base = process.env.SHOP_URL || 'http://127.0.0.1:8080';
const mode = process.argv[2] || 'read';
assert.ok(['read', 'seed', 'verify'].includes(mode), 'Expected read, seed or verify');

async function request(path, options = {}) {
  const response = await fetch(new URL(path, base), {
    signal: AbortSignal.timeout(8000),
    ...options,
  });
  assert.equal(response.status, 200, path + ' returned HTTP ' + response.status);
  return response;
}

async function api(path, options) {
  const response = await request('/api/shop/' + path, options);
  const result = await response.json();
  assert.equal(result.success, true);
  return result.data;
}

const html = await (await request('/')).text();
assert.match(html, /<title>ShopEase/);
const js = html.match(/src="(\/assets\/[^"]+\.js)"/)?.[1];
assert.ok(js, 'Missing compiled React entry point');
assert.match((await request(js)).headers.get('content-type') || '', /javascript/);
assert.equal((await api('health')).status, 'ok');
const products = await api('products');
assert.ok(products.length > 0 && products[0].price > 0);
assert.ok((await api('reviews')).length > 0);
console.log('Storefront, JavaScript, API, SQLite, products and reviews are ready.');

// Only CI seeds an isolated test cart. A normal deployment check is read-only.
if (mode !== 'read') {
  const id = process.env.TEST_CART_ID;
  assert.ok(id, 'TEST_CART_ID is required for the persistence test');
  const headers = { 'X-Cart-Id': id, 'Content-Type': 'application/json' };
  const product = products[0];
  if (mode === 'seed') {
    await api('cart', {
      method: 'PUT', headers,
      body: JSON.stringify({ version: 0, items: [{ productId: product.id, quantity: 2 }] }),
    });
  }
  const cart = await api('cart', { headers });
  assert.equal(cart.version, 1);
  assert.equal(cart.items[0].id, product.id);
  assert.equal(cart.items[0].quantity, 2);
  assert.equal(cart.summary.total, 2 * product.price + 10);
  console.log(mode === 'seed' ? 'Saved test cart.' : 'Test cart survived recreation.');
}
