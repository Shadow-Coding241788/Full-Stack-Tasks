import { Controller, Get, Res } from '@nestjs/common';
import { Response } from 'express';
import { join } from 'node:path';

@Controller()
export class AppController {
  @Get()
  showLoginPage(@Res() response: Response): void {
    response.sendFile(join(__dirname, '..', 'public', 'login.html'));
  }

  @Get(['login', 'login.html'])
  showLoginAlias(@Res() response: Response): void {
    response.sendFile(join(__dirname, '..', 'public', 'login.html'));
  }

  @Get(['signup', 'signup.html'])
  showSignupPage(@Res() response: Response): void {
    response.sendFile(join(__dirname, '..', 'public', 'signup.html'));
  }

  @Get(['shop', 'index.html'])
  showShopPage(@Res() response: Response): void {
    response.sendFile(join(__dirname, '..', 'public', 'shop.html'));
  }

  @Get(['cart', 'cart.html'])
  showCartPage(@Res() response: Response): void {
    response.sendFile(join(__dirname, '..', 'public', 'cart.html'));
  }

  @Get(['checkout', 'checkout.html'])
  showCheckoutPage(@Res() response: Response): void {
    response.sendFile(join(__dirname, '..', 'public', 'checkout.html'));
  }

  @Get('api')
  getApiInfo(): { name: string; status: string; endpoints: string[] } {
    return {
      name: 'ShopEase API',
      status: 'ok',
      endpoints: [
        '/api/shop/products',
        '/api/shop/reviews',
        '/api/shop/cart',
        '/api/shop/signup',
        '/api/shop/login',
        '/api/shop/checkout',
        '/shop',
      ],
    };
  }
}
