import { Body, Controller, Get, Headers, Post, Put } from '@nestjs/common';
import { UpdateCartDto } from './dto/cart.dto';
import { CheckoutDto } from './dto/checkout.dto';
import { LoginDto } from './dto/login.dto';
import { SignupDto } from './dto/signup.dto';
import { Cart, Product, PublicUser, Review } from './models/shop.model';
import { ShopService } from './shop.service';

@Controller('shop')
export class ShopController {
  constructor(private readonly shopService: ShopService) {}

  @Get('health')
  health() {
    return this.shopService.health();
  }

  @Get('products')
  getProducts(): Product[] {
    return this.shopService.getFeaturedProducts();
  }

  @Get('reviews')
  getReviews(): Review[] {
    return this.shopService.getCustomerReviews();
  }

  @Get('cart')
  getCart(@Headers('x-cart-id') id: string): Cart {
    return this.shopService.getCart(id);
  }

  @Put('cart')
  updateCart(@Headers('x-cart-id') id: string, @Body() body: UpdateCartDto): Cart {
    return this.shopService.updateCart(id, body);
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
  checkout(@Headers('x-cart-id') id: string, @Body() body: CheckoutDto) {
    return this.shopService.placeOrder(id, body);
  }
}
