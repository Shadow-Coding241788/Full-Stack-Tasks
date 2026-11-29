import { RequestMethod, ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HttpExceptionFilter } from './common/filters/http-exception.filter';

async function bootstrap(): Promise<void> {
  const app = await NestFactory.create(AppModule);

  app.setGlobalPrefix('api', {
    exclude: [
      { path: '/', method: RequestMethod.GET },
      { path: 'login', method: RequestMethod.GET },
      { path: 'login.html', method: RequestMethod.GET },
      { path: 'signup', method: RequestMethod.GET },
      { path: 'signup.html', method: RequestMethod.GET },
      { path: 'shop', method: RequestMethod.GET },
      { path: 'index.html', method: RequestMethod.GET },
      { path: 'cart', method: RequestMethod.GET },
      { path: 'cart.html', method: RequestMethod.GET },
      { path: 'checkout', method: RequestMethod.GET },
      { path: 'checkout.html', method: RequestMethod.GET },
      { path: 'api', method: RequestMethod.GET },
    ],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      transform: true,
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );
  app.useGlobalFilters(new HttpExceptionFilter());

  const port = Number(process.env.PORT ?? 3000);
  await app.listen(port);
  console.log(`ShopEase login page: http://localhost:${port}`);
  console.log(`ShopEase API: http://localhost:${port}/api`);
}

void bootstrap();
