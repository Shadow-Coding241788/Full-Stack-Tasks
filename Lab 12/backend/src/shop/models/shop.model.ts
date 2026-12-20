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

export interface CartItem extends Product {
  quantity: number;
}

export interface Cart {
  items: CartItem[];
  summary: OrderSummary;
  version: number;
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

