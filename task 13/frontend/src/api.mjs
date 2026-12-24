import axios from 'axios';

function browserCartId() {
  const key = 'shopease-task-13-cart-id';
  try {
    const id = localStorage.getItem(key) || crypto.randomUUID();
    localStorage.setItem(key, id);
    return id;
  } catch {
    return crypto.randomUUID();
  }
}

export function createShopApi(cartId = browserCartId(), baseURL = '/api/shop') {
  const client = axios.create({ baseURL, timeout: 10000 });
  const cartConfig = { headers: { 'X-Cart-Id': cartId } };

  // Nest wraps all successful responses in { success, data, meta }.
  client.interceptors.response.use(response => {
    if (response.data?.success !== true) throw new Error('Invalid response from the store.');
    return response.data.data;
  });

  return {
    products: signal => client.get('/products', { signal }),
    reviews: signal => client.get('/reviews', { signal }),
    cart: signal => client.get('/cart', { ...cartConfig, signal }),
    saveCart: (items, version) => client.put('/cart', {
      version,
      items: items.map(({ id, quantity }) => ({ productId: id, quantity })),
    }, cartConfig),
    signup: (fullName, email, password) => client.post('/signup', { fullName, email, password }),
    login: (email, password) => client.post('/login', { email, password }),
    checkout: ({ payment, ...delivery }, version) => client.post('/checkout', {
      ...delivery,
      version,
      paymentMethod: payment === 'Cash on Delivery' ? 'cash-on-delivery' : 'card',
    }, cartConfig),
  };
}

export function errorMessage(error) {
  const message = error.response?.data?.error?.message;
  if (Array.isArray(message)) return message.join(' ');
  return message || 'Could not reach the store. Check the server and try again.';
}
