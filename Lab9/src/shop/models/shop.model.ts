export interface Product {
  id: number;
  name: string;
  description: string;
  price: number;
  image: string;
  category: string;
}

export interface Review {
  id: number;
  customerName: string;
  rating: number;
  comment: string;
}

export interface CartItem {
  productId: number;
  productName: string;
  price: number;
  quantity: number;
  image: string;
}

export interface OrderSummary {
  subtotal: number;
  shipping: number;
  total: number;
}

export interface PublicUser {
  id: number;
  fullName: string;
  email: string;
}

export interface CheckoutDetails {
  firstName: string;
  lastName: string;
  email: string;
  address: string;
  city: string;
  postalCode: string;
  paymentMethod: 'card' | 'cash-on-delivery';
}
