import { Body, Controller, Get, Post } from '@nestjs/common';
import { CheckoutDto } from './dto/checkout.dto';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { CartItem, OrderSummary, Product, PublicUser, Review } from './models/shop.model';
import { ShopService } from './shop.service';

@Controller('shop')
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @Get('products')
  getProducts(): Product[] {
    return this.shopService.getFeaturedProducts();
  }

  @Get('reviews')
  getReviews(): Review[] {
    return this.shopService.getCustomerReviews();
  }

  @Get('cart')
  getCart(): { items: CartItem[]; summary: OrderSummary } {
    return this.shopService.getCart();
  }

  @Post('signup')
  signUp(@Body() body: SignupDto): Promise<PublicUser> {
    return this.shopService.registerUser(body);
  }

  @Post('login')
  login(@Body() body: LoginDto): Promise<PublicUser> {
    return this.shopService.loginUser(body.email, body.password);
  }

  @Post('checkout')
  checkout(@Body() body: CheckoutDto): { success: boolean; summary: OrderSummary } {
    return {
      success: true,
      summary: this.shopService.placeOrder(body),
    };
  }
}
