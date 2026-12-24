import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, before, test } from 'node:test';
import axios from 'axios';
import { createApp } from '../backend/dist/main.js';
import { createShopApi, errorMessage } from '../frontend/src/api.mjs';

let app, baseURL;
const makeClient = () => createShopApi(randomUUID(), baseURL);
const delivery = {
  firstName: 'Test', lastName: 'Shopper', email: 'test@example.com',
  address: '123 Test Street', city: 'Lahore', postalCode: '54000',
  payment: 'Cash on Delivery',
};

before(async () => {
  process.env.SHOP_DB = ':memory:';
  app = await createApp();
  app.useLogger(false);
  await app.listen(0, '127.0.0.1');
  baseURL = (await app.getUrl()) + '/api/shop';
});

after(async () => app?.close());

test('health reports that the API can query the cart database', async () => {
  const { data, status } = await axios.get(baseURL + '/health');
  assert.equal(status, 200);
  assert.equal(data.success, true);
  assert.deepEqual(data.data, { status: 'ok' });
});

test('Axios reads the ShopEase products and reviews from Nest', async () => {
  const api = makeClient();
  const products = await api.products();
  assert.equal(products.length, 4);
  assert.equal(products[0].name, 'Smartphone');
  assert.equal((await api.reviews())[0].customerName, 'Ali Khan');
});

test('signup and login validate input, reject duplicates and omit passwords', async () => {
  const api = makeClient();
  const email = 'shopper@example.com';
  const password = 'sample-only-123';
  const user = await api.signup('Test Shopper', email, password);
  assert.deepEqual(Object.keys(user).sort(), ['email', 'fullName', 'id']);
  assert.deepEqual(await api.login(email.toUpperCase(), password), user);
  await assert.rejects(api.signup('Test Shopper', email, password), e => e.response.status === 409);
  await assert.rejects(api.login(email, 'wrong-password'), e =>
    e.response.status === 401 && errorMessage(e).includes('incorrect'));
  await assert.rejects(api.signup('A', email, 'short'), e =>
    e.response.status === 400 && errorMessage(e).includes('password'));
});

test('cart quantities, removal, browser isolation and stale updates', async () => {
  const api = makeClient();
  const cart = await api.cart();
  assert.equal(cart.summary.total, 0);
  const first = await api.saveCart([{ id: 2, quantity: 2 }], cart.version);
  assert.deepEqual(first.summary, { subtotal: 258, shipping: 10, total: 268 });
  assert.deepEqual(await api.cart(), first);
  assert.deepEqual(await makeClient().cart(), cart);
  const updated = await api.saveCart([{ id: 2, quantity: 3 }], first.version);
  await assert.rejects(api.saveCart([], first.version), e => e.response.status === 409);
  assert.equal(updated.summary.total, 397);
  assert.equal((await api.saveCart([], updated.version)).summary.total, 0);
});

test('invalid items and client-supplied prices cannot affect totals', async () => {
  const api = makeClient();
  for (const items of [[{ id: 99, quantity: 1 }], [{ id: 1, quantity: -1 }],
    [{ id: 2, quantity: 1 }, { id: 2, quantity: 1 }]]) {
    await assert.rejects(api.saveCart(items, 0), e => e.response.status === 400);
  }
  await assert.rejects(axios.put(baseURL + '/cart', {
    items: [{ productId: 1, quantity: 1, price: 0 }], version: 0,
  }, { headers: { 'X-Cart-Id': randomUUID() } }), e => e.response.status === 400);
});

test('checkout preserves the cart on failure and clears it once on success', async () => {
  const api = makeClient();
  const cart = await api.saveCart([{ id: 3, quantity: 2 }, { id: 4, quantity: 1 }], 0);
  await assert.rejects(api.checkout(delivery, 0), e => e.response.status === 409);
  await assert.rejects(api.checkout({ ...delivery, address: '' }, cart.version),
    e => e.response.status === 400);
  assert.deepEqual(await api.cart(), cart);
  const order = await api.checkout(delivery, cart.version);
  assert.ok(order.orderId > 0);
  assert.equal(order.summary.total, 347);
  assert.deepEqual((await api.cart()).items, []);
  await assert.rejects(api.checkout(delivery, cart.version), e => e.response.status === 400);
});
