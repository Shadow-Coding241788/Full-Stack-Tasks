import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { APP_GUARD, APP_INTERCEPTOR } from '@nestjs/core';
import { AppController } from './app.controller';
import { RequestContextGuard } from './common/guards/request-context.guard';
import { ApiResponseInterceptor } from './common/interceptors/api-response.interceptor';
import { RequestContextMiddleware } from './common/middleware/request-context.middleware';
import { ShopController } from './shop/shop.controller';
import { ShopService } from './shop/shop.service';

@Module({
  controllers: [AppController, ShopController],
  providers: [
    ShopService,
    { provide: APP_GUARD, useClass: RequestContextGuard },
    { provide: APP_INTERCEPTOR, useClass: ApiResponseInterceptor },
  ],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer): void {
    consumer
      .apply(RequestContextMiddleware)
      .forRoutes(AppController, ShopController);
  }
}
