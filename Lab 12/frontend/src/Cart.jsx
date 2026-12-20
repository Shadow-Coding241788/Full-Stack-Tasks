import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import OrderTotals from './OrderTotals.jsx';
import { formatPrice } from './catalog.js';

function CartItem({ item, onQuantityChange, onRemove }) {
  const [quantityDraft, setQuantityDraft] = useState(null);
  const inputId = `quantity-${item.id}`;

  function handleQuantityChange(event) {
    const input = event.target;
    setQuantityDraft(input.value);

    if (input.validity.valid && Number.isSafeInteger(input.valueAsNumber)) {
      onQuantityChange(item.id, input.valueAsNumber);
    }
  }

  return (
    <article className="card shadow-sm border-0 mb-3" aria-label={item.name}>
      <div className="card-body">
        <div className="row align-items-center g-3">
          <div className="col-4 col-md-2">
            <img src={item.image} className="cart-image rounded" alt={item.name} />
          </div>
          <div className="col-8 col-md-3">
            <h2 className="h5">{item.name}</h2>
            <p className="text-muted mb-0">{formatPrice(item.price)} each</p>
          </div>
          <div className="col-5 col-md-3">
            <label className="form-label" htmlFor={inputId}>
              Quantity<span className="visually-hidden"> for {item.name}</span>
            </label>
            <input
              type="number"
              id={inputId}
              className="form-control quantity-input"
              min="1"
              max="999"
              step="1"
              required
              value={quantityDraft ?? item.quantity}
              onChange={handleQuantityChange}
              onBlur={() => setQuantityDraft(null)}
            />
          </div>
          <div className="col-3 col-md-2">
            <p className="h5 mb-0">{formatPrice(item.price * item.quantity)}</p>
          </div>
          <div className="col-4 col-md-2">
            <button
              className="btn btn-danger w-100"
              type="button"
              aria-label={`Remove ${item.name}`}
              onClick={() => onRemove(item.id)}
            >
              Remove
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export default function Cart({ items, totals, saving, onQuantityChange, onRemove }) {
  return (
    <main className="container py-5">
      <div className="d-flex align-items-center justify-content-between flex-wrap gap-3 mb-4">
        <h1 className="h2 fw-bold mb-0">Shopping Cart</h1>
        <Link to="/products" className="btn btn-outline-primary">Continue Shopping</Link>
      </div>

      {items.length === 0 ? (
        <p className="text-muted">Your cart is empty.</p>
      ) : (
        <>
          {items.map(item => (
            <CartItem
              key={item.id}
              item={item}
              onQuantityChange={onQuantityChange}
              onRemove={onRemove}
            />
          ))}
          <div className="card shadow-sm border-0 mt-4">
            <div className="card-body row align-items-center justify-content-between g-3">
              <div className="col-md-5" aria-live="polite">
                <OrderTotals {...totals} />
              </div>
              <div className="col-md-auto">
                {saving ? (
                  <button className="btn btn-success btn-lg" disabled>Saving cart…</button>
                ) : (
                  <Link to="/checkout" className="btn btn-success btn-lg">Proceed to Checkout</Link>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </main>
  );
}
