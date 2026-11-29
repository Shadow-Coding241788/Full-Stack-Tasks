import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { compare, hash } from 'bcryptjs';
import {
  CartItem,
  CheckoutDetails,
  OrderSummary,
  Product,
  PublicUser,
  Review,
} from './models/shop.model';

interface StoredUser extends PublicUser {
  passwordHash: string;
}

@Injectable()
export class ShopService {
  private readonly products: Product[] = [
    {
      id: 1,
      name: 'Smartphone',
      description: 'Modern smartphone with premium features.',
      price: 499,
      image: 'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&q=80',
      category: 'electronics',
    },
    {
      id: 2,
      name: 'Headphones',
      description: 'Wireless headphones with clear sound.',
      price: 129,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&q=80',
      category: 'audio',
    },
    {
      id: 3,
      name: 'Running Shoes',
      description: 'Comfortable shoes for everyday activity.',
      price: 89,
      image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&q=80',
      category: 'fashion',
    },
    {
      id: 4,
      name: 'Smart Watch',
      description: 'Track your activity and stay connected.',
      price: 159,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=600&q=80',
      category: 'wearables',
    },
  ];

  private readonly reviews: Review[] = [
    {
      id: 1,
      customerName: 'Ali Khan',
      rating: 5,
      comment: 'Great website and very easy ordering process. My order arrived quickly.',
    },
    {
      id: 2,
      customerName: 'Sarah Ahmed',
      rating: 4,
      comment: 'The products were exactly as shown. I will definitely shop here again.',
    },
    {
      id: 3,
      customerName: 'Hamza Malik',
      rating: 5,
      comment: 'Simple interface, good prices, and a smooth checkout experience.',
    },
  ];

  private readonly users: StoredUser[] = [];

  private readonly cart: CartItem[] = [
    {
      productId: 2,
      productName: 'Headphones',
      price: 129,
      quantity: 1,
      image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=300&q=80',
    },
    {
      productId: 4,
      productName: 'Smart Watch',
      price: 159,
      quantity: 2,
      image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=300&q=80',
    },
  ];

  getFeaturedProducts(): Product[] {
    return this.products.map((product) => ({ ...product }));
  }

  getCustomerReviews(): Review[] {
    return this.reviews.map((review) => ({ ...review }));
  }

  getCart(): { items: CartItem[]; summary: OrderSummary } {
    const items = this.cart.map((item) => ({ ...item }));
    return { items, summary: this.getCartSummary() };
  }

  async registerUser(user: SignupUser): Promise<PublicUser> {
    const email = user.email.toLowerCase();
    if (this.users.some((existingUser) => existingUser.email === email)) {
      throw new ConflictException('An account with this email already exists.');
    }

    const newUser: StoredUser = {
      id: this.users.length + 1,
      fullName: user.fullName,
      email,
      passwordHash: await hash(user.password, 12),
    };
    this.users.push(newUser);
    return this.toPublicUser(newUser);
  }

  async loginUser(email: string, password: string): Promise<PublicUser> {
    const user = this.users.find(
      (storedUser) => storedUser.email === email.toLowerCase(),
    );
    if (!user || !(await compare(password, user.passwordHash))) {
      throw new UnauthorizedException('Email or password is incorrect.');
    }

    return this.toPublicUser(user);
  }

  placeOrder(_customer: CheckoutDetails): OrderSummary {
    return this.getCartSummary();
  }

  private getCartSummary(): OrderSummary {
    const subtotal = this.cart.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    );
    const shipping = 10;
    return { subtotal, shipping, total: subtotal + shipping };
  }

  private toPublicUser(user: StoredUser): PublicUser {
    return { id: user.id, fullName: user.fullName, email: user.email };
  }
}

interface SignupUser {
  fullName: string;
  email: string;
  password: string;
}
