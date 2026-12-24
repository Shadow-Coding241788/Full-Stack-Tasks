import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { compare, hash } from 'bcryptjs';
import { isUUID } from 'class-validator';
import { ShopDatabase } from './database';
import { CartLineDto, UpdateCartDto } from './dto/cart.dto';
import { CheckoutDto } from './dto/checkout.dto';
import { SignupDto } from './dto/signup.dto';
import { Cart, Product, PublicUser, Review } from './models/shop.model';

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

  constructor(private readonly storage: ShopDatabase) {}

  health() {
    // A missing table or an inaccessible SQLite file must fail the readiness probe.
    this.storage.db.prepare('SELECT 1 FROM carts LIMIT 1').get();
    return { status: 'ok' };
  }

  getFeaturedProducts(): Product[] {
    return this.products;
  }

  getCustomerReviews(): Review[] {
    return this.reviews;
  }

  private priceCart(lines: CartLineDto[], version: number): Cart {
    const items = lines.map(({ productId, quantity }) => {
      const product = this.products.find(item => item.id === productId);
      if (!product) throw new BadRequestException('Unknown product.');
      return { ...product, quantity };
    });
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const shipping = items.length ? 10 : 0;
    return { items, version, summary: { subtotal, shipping, total: subtotal + shipping } };
  }

  getCart(id: string): Cart {
    if (!isUUID(id, 4)) throw new BadRequestException('Invalid cart ID.');
    const row = this.storage.db.prepare('SELECT items, version FROM carts WHERE id = ?').get(id);
    return row ? this.priceCart(JSON.parse(String(row.items)), Number(row.version)) : this.priceCart([], 0);
  }

  updateCart(id: string, { items, version }: UpdateCartDto): Cart {
    if (!isUUID(id, 4)) throw new BadRequestException('Invalid cart ID.');
    const cart = this.priceCart(items, version + 1);
    const db = this.storage.db;
    const result = version === 0
      ? db.prepare('INSERT INTO carts (items, id, version) VALUES (?, ?, 1) ON CONFLICT DO NOTHING')
          .run(JSON.stringify(items), id)
      : db.prepare('UPDATE carts SET items = ?, version = version + 1 WHERE id = ? AND version = ?')
          .run(JSON.stringify(items), id, version);
    if (!result.changes) {
      throw new ConflictException('Your cart changed. Refresh the page and try again.');
    }
    return cart;
  }

  placeOrder(id: string, { version, ...delivery }: CheckoutDto) {
    const db = this.storage.db;
    db.exec('BEGIN IMMEDIATE');
    try {
      const cart = this.getCart(id);
      if (!cart.items.length) throw new BadRequestException('Your cart is empty.');
      // Clear only the cart version the shopper reviewed. A stale checkout rolls back.
      const emptyCart = this.updateCart(id, { items: [], version });
      const result = db.prepare('INSERT INTO orders (delivery, cart) VALUES (?, ?)')
        .run(JSON.stringify(delivery), JSON.stringify(cart));
      db.exec('COMMIT');
      return { orderId: Number(result.lastInsertRowid), summary: cart.summary, cart: emptyCart };
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  async registerUser({ fullName, email, password }: SignupDto): Promise<PublicUser> {
    email = email.toLowerCase();
    const passwordHash = await hash(password, 12);
    const result = this.storage.db.prepare(`
      INSERT INTO users (fullName, email, passwordHash) VALUES (?, ?, ?)
      ON CONFLICT(email) DO NOTHING
    `).run(fullName, email, passwordHash);
    if (!result.changes) throw new ConflictException('An account with this email already exists.');
    return { id: Number(result.lastInsertRowid), fullName, email };
  }

  async loginUser(email: string, password: string): Promise<PublicUser> {
    const user = this.storage.db.prepare('SELECT * FROM users WHERE email = ?').get(email.toLowerCase());
    if (!user || !(await compare(password, String(user.passwordHash)))) {
      throw new UnauthorizedException('Email or password is incorrect.');
    }
    return { id: Number(user.id), fullName: String(user.fullName), email: String(user.email) };
  }
}
