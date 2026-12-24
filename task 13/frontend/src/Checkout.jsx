import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { errorMessage } from './api.mjs';
import OrderTotals from './OrderTotals.jsx';
import { formatPrice } from './catalog.js';

const deliveryFields = [
  { name: 'firstName', label: 'First Name', autoComplete: 'given-name', column: 'col-md-6' },
  { name: 'lastName', label: 'Last Name', autoComplete: 'family-name', column: 'col-md-6' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', column: 'col-12' },
  {
    name: 'address', minLength: 5, label: 'Address', autoComplete: 'street-address', column: 'col-12',
    placeholder: 'House number, street and area',
  },
  { name: 'city', label: 'City', autoComplete: 'address-level2', column: 'col-md-6' },
  { name: 'postalCode', minLength: 3, label: 'Postal Code', autoComplete: 'postal-code', column: 'col-md-6' },
];

export default function Checkout({ items, totals, saving, onOrder }) {
  const [delivery, setDelivery] = useState({
    firstName: '', lastName: '', email: '', address: '', city: '', postalCode: '',
    payment: 'Cash on Delivery',
  });
  const [order, setOrder] = useState(null);

  const [error, setError] = useState('');

  function updateField(event) {
    const { name, value } = event.target;
    setDelivery(previous => ({ ...previous, [name]: value }));
  }

  async function placeOrder(event) {
    event.preventDefault();
    if (saving) return;
    setError('');
    try {
      const result = await onOrder(delivery);
      setOrder({ id: result.orderId, total: result.summary.total, payment: delivery.payment });
      window.scrollTo(0, 0);
    } catch (error) {
      setError(errorMessage(error));
    }
  }

  if (order) {
    return (
      <main className="container py-5">
        <div className="alert alert-success" role="status">
          <h1 className="h2 fw-bold">Demo order #{order.id} placed</h1>
          <p className="mb-0">Order total {formatPrice(order.total)} · {order.payment}</p>
        </div>
        <Link to="/products" className="btn btn-primary">Continue Shopping</Link>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="container py-5">
        <h1 className="h2 fw-bold mb-4">Checkout</h1>
        <p>Your cart is empty. Add a product to continue.</p>
        <Link to="/products" className="btn btn-primary">Browse Products</Link>
      </main>
    );
  }

  return (
    <main className="container py-5">
      <Link to="/cart" className="btn btn-outline-primary mb-4">Back to Cart</Link>
      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card shadow-sm border-0 p-4">
            <h1 className="h2 fw-bold mb-2">Checkout</h1>
            <p className="text-muted mb-4">Demo checkout. Use sample delivery details.</p>
            <form onSubmit={placeOrder}>
              <div className="row g-3">
                {deliveryFields.map(field => (
                  <div className={field.column} key={field.name}>
                    <label className="form-label" htmlFor={`delivery-${field.name}`}>{field.label}</label>
                    <input
                      className="form-control"
                      id={`delivery-${field.name}`}
                      name={field.name}
                      type={field.type ?? 'text'}
                      autoComplete={field.autoComplete}
                      placeholder={field.placeholder}
                      minLength={field.minLength}
                      disabled={saving}
                      required
                      value={delivery[field.name]}
                      onChange={updateField}
                    />
                  </div>
                ))}
                <div className="col-12">
                  <label htmlFor="payment" className="form-label">Payment Method</label>
                  <select disabled={saving} className="form-select" name="payment" id="payment" value={delivery.payment} onChange={updateField}>
                    <option>Cash on Delivery</option>
                    <option>Credit Card</option>
                    <option>Debit Card</option>
                  </select>
                </div>
                {delivery.payment !== 'Cash on Delivery' && (
                  <p className="col-12 text-muted mb-0">This demo simulates card payment without collecting card details.</p>
                )}
                <div className="col-12">
                  {error && <p className="alert alert-danger" role="alert">{error}</p>}
                  <button type="submit" disabled={saving} className="btn btn-success btn-lg w-100">
                    {saving ? 'Please wait…' : 'Place Demo Order'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>

        <div className="col-lg-5">
          <section className="card shadow-sm border-0 p-4" aria-labelledby="order-summary">
            <h2 className="h4 fw-bold mb-3" id="order-summary">Order Summary</h2>
            <ul className="list-unstyled mb-0">
              {items.map(item => (
                <li key={item.id} className="d-flex justify-content-between gap-3 border-bottom py-3">
                  <span>{item.name} × {item.quantity}</span>
                  <strong>{formatPrice(item.price * item.quantity)}</strong>
                </li>
              ))}
            </ul>
            <OrderTotals {...totals} />
          </section>
        </div>
      </div>
    </main>
  );
}
