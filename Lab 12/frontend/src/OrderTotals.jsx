import React from 'react';
import { formatPrice } from './catalog.js';

export default function OrderTotals({ subtotal, shipping, total }) {
  return (
    <dl className="mb-0 pt-3">
      <div className="d-flex justify-content-between gap-3">
        <dt className="fw-normal">Subtotal</dt>
        <dd>{formatPrice(subtotal)}</dd>
      </div>
      <div className="d-flex justify-content-between gap-3">
        <dt className="fw-normal">Shipping</dt>
        <dd>{formatPrice(shipping)}</dd>
      </div>
      <div className="d-flex justify-content-between gap-3 border-top pt-3 mt-2 h5 mb-0">
        <dt>Total</dt>
        <dd className="fw-bold mb-0">{formatPrice(total)}</dd>
      </div>
    </dl>
  );
}
