# ShopEase - Lab 9 (NestJS request pipeline)

This folder is a standalone NestJS API version of the ShopEase store from Labs 3, 7, and 8. It keeps the featured products, customer reviews, sample cart, signup, login, and checkout flows while adding a full Nest request pipeline.

## Run

Use Node.js 20 or newer. From this folder, install dependencies and start the API:

```powershell
npm install
npm run start:dev
```

Open `http://localhost:3000` to see the login page. The API listens at `http://localhost:3000/api`. Build it with `npm run build`.

## Request pipeline

For requests to `ShopController`, Nest processes:

1. `RequestContextMiddleware` validates or creates an `x-request-id`, adds it to the response, and logs the request.
2. `RequestContextGuard` confirms that the middleware initialized the request context.
3. `ApiResponseInterceptor` wraps successful results with request metadata.
4. The global `ValidationPipe` transforms DTOs, rejects unknown fields, and validates request bodies.
5. `ShopController` calls `ShopService` to handle the store operation.
6. `HttpExceptionFilter` formats HTTP and unexpected errors into a consistent JSON response.

## Endpoints

| Method | Path | Purpose |
| --- | --- | --- |
| GET | `/` | ShopEase login page |
| GET | `/login` | ShopEase login page |
| GET | `/signup` | ShopEase account creation page |
| GET | `/shop` | ShopEase storefront |
| GET | `/cart` | Browser cart page |
| GET | `/checkout` | Browser checkout page |
| GET | `/api` | API status and endpoint index |
| GET | `/api/shop/products` | Featured products |
| GET | `/api/shop/reviews` | Customer reviews |
| GET | `/api/shop/cart` | Cart items and order summary |
| POST | `/api/shop/signup` | Create an account |
| POST | `/api/shop/login` | Verify account credentials |
| POST | `/api/shop/checkout` | Calculate the checkout summary |

Example request:

```json
{
  "fullName": "Taylor Smith",
  "email": "taylor@example.com",
  "password": "sample-pass-123"
}
```

Successful responses have `success`, `data`, and `meta` fields. Errors have `success: false`, an `error` object, and request metadata. User passwords are hashed in memory and are never included in responses. This lab uses in-memory sample data; accounts and cart changes do not persist, and payment processing is not implemented.
