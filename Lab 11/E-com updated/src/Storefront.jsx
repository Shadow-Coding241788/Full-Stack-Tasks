import React from 'react';
import { Link } from 'react-router-dom';
import { formatPrice, products } from './catalog.js';

const reviews = [
  {
    name: 'Ali Khan',
    rating: 5,
    text: 'Great website and very easy ordering process. My order arrived quickly.',
  },
  {
    name: 'Sarah Ahmed',
    rating: 4,
    text: 'The products were exactly as shown. I will definitely shop here again.',
  },
  {
    name: 'Hamza Malik',
    rating: 5,
    text: 'Simple interface, good prices, and a smooth checkout experience.',
  },
];

export default function Storefront({ onAddToCart, cartMessage, addedQuantity }) {
  return (
    <>
      <main>
        <section className="hero-section">
          <div className="container py-5">
            <div className="row align-items-center">
              <div className="col-lg-7 text-white">
                <span className="badge bg-warning text-dark mb-3">NEW COLLECTION</span>
                <h1 className="display-4 fw-bold">Everything You Need, All in One Place</h1>
                <p className="lead">
                  Shop quality products at affordable prices with a fast and simple shopping experience.
                </p>
                <Link to="/products" className="btn btn-light btn-lg">Shop Now</Link>
              </div>
              <div className="col-lg-5 mt-4">
                <div className="hero-card bg-white text-dark rounded-4 shadow p-4 text-center">
                  <h2 className="h3 fw-bold">Special Offer</h2>
                  <p>Get up to</p>
                  <div className="display-3 fw-bold text-primary">30%</div>
                  <p>off selected products</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="products" className="py-5" aria-labelledby="products-title">
          <div className="container">
            <div className="text-center mb-4">
              <h2 className="fw-bold" id="products-title">Featured Products</h2>
              <p className="text-muted">Choose from our popular collection</p>
              <div className="cart-feedback text-success" role="status">
                {cartMessage && `${cartMessage.name} added to cart (${addedQuantity} in cart).`}
              </div>
            </div>
            <div className="row g-4">
              {products.map(product => (
                <div key={product.id} className="col-md-6 col-lg-3">
                  <article className="card product-card h-100 shadow-sm">
                    <img src={product.image} className="card-img-top product-image" alt={product.name} />
                    <div className="card-body d-flex flex-column">
                      <h3 className="h5 card-title">{product.name}</h3>
                      <p className="card-text text-muted">{product.description}</p>
                      <p className="h5 text-primary mt-auto">{formatPrice(product.price)}</p>
                      <button
                        type="button"
                        className="btn btn-primary w-100"
                        aria-label={`Add to Cart: ${product.name}`}
                        onClick={() => onAddToCart(product)}
                      >
                        Add to Cart
                      </button>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="reviews" className="py-5 bg-light" aria-labelledby="reviews-title">
          <div className="container">
            <div className="text-center mb-5">
              <h2 className="fw-bold" id="reviews-title">Customer Reviews</h2>
              <p className="text-muted">What our customers say</p>
            </div>
            <div className="row g-4">
              {reviews.map(review => (
                <div key={review.name} className="col-md-4">
                  <article className="card review-card h-100 shadow-sm border-0">
                    <div className="card-body">
                      <h3 className="h5">{review.name}</h3>
                      <div className="rating" role="img" aria-label={`${review.rating} out of 5 stars`}>
                        {'★'.repeat(review.rating)}{'☆'.repeat(5 - review.rating)}
                      </div>
                      <p className="text-muted">{review.text}</p>
                    </div>
                  </article>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="bg-dark text-white text-center py-4">
        <p className="mb-0">© 2026 ShopEase. All Rights Reserved.</p>
      </footer>
    </>
  );
}
