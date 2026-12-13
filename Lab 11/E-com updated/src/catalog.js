const imageBase = 'https://images.unsplash.com/';
const imageOptions = '?auto=format&fit=crop&w=600&q=80';

export const products = [
  {
    id: 'smartphone',
    name: 'Smartphone',
    description: 'Modern smartphone with premium features.',
    price: 499,
    image: `${imageBase}photo-1511707171634-5f897ff02aa9${imageOptions}`,
  },
  {
    id: 'headphones',
    name: 'Headphones',
    description: 'Wireless headphones with clear sound.',
    price: 129,
    image: `${imageBase}photo-1505740420928-5e560c06d30e${imageOptions}`,
  },
  {
    id: 'running-shoes',
    name: 'Running Shoes',
    description: 'Comfortable shoes for everyday activity.',
    price: 89,
    image: `${imageBase}photo-1542291026-7eec264c27ff${imageOptions}`,
  },
  {
    id: 'smart-watch',
    name: 'Smart Watch',
    description: 'Track your activity and stay connected.',
    price: 159,
    image: `${imageBase}photo-1523275335684-37898b6baf30${imageOptions}`,
  },
];

const dollars = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export function formatPrice(amount) {
  return dollars.format(amount);
}
