import React, { useEffect, useRef, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import AuthForm from './AuthForm.jsx';
import Cart from './Cart.jsx';
import Checkout from './Checkout.jsx';
import Storefront from './Storefront.jsx';
import { shop } from './shop.js';
import { errorMessage } from './api.mjs';

function Navbar({ itemCount }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const closeMenu = () => setMenuOpen(false);

  return (
    <nav className="navbar navbar-expand-lg navbar-dark bg-dark" aria-label="Main navigation">
      <div className="container">
        <Link className="navbar-brand fw-bold" to="/" onClick={closeMenu}>ShopEase</Link>
        <button
          className="navbar-toggler"
          type="button"
          aria-controls="navbar-menu"
          aria-expanded={menuOpen}
          aria-label="Toggle navigation"
          onClick={() => setMenuOpen(open => !open)}
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className={`collapse navbar-collapse${menuOpen ? ' show' : ''}`} id="navbar-menu">
          <div className="navbar-nav me-auto">
            <NavLink className="nav-link" to="/" end onClick={closeMenu}>Home</NavLink>
            <NavLink className="nav-link" to="/products" onClick={closeMenu}>Products</NavLink>
            <NavLink className="nav-link" to="/reviews" onClick={closeMenu}>Reviews</NavLink>
          </div>
          <div className="d-flex gap-2 mt-2 mt-lg-0">
            <Link className="btn btn-outline-light" to="/login" onClick={closeMenu}>Login</Link>
            <Link className="btn btn-primary" to="/signup" onClick={closeMenu}>Sign Up</Link>
            <Link className="btn btn-warning" to="/cart" onClick={closeMenu}>Cart ({itemCount})</Link>
          </div>
        </div>
      </div>
    </nav>
  );
}

const pageTitles = {
  '/': 'Home',
  '/products': 'Products',
  '/reviews': 'Reviews',
  '/cart': 'Cart',
  '/checkout': 'Checkout',
  '/login': 'Login',
  '/signup': 'Sign Up',
};

export default function App() {
  const [catalog, setCatalog] = useState(null);
  const [cart, setCart] = useState(null);
  const [cartMessage, setCartMessage] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [cartError, setCartError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const [saving, setSaving] = useState(false);
  const pendingCart = useRef(null);
  const { pathname, key } = useLocation();

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setLoadError('');
    Promise.all([shop.products(signal), shop.reviews(signal), shop.cart(signal)])
      .then(([products, reviews, initialCart]) => {
        if (signal.aborted) return;
        setCatalog({ products, reviews });
        setCart(initialCart);
      })
      .catch(error => {
        if (!signal.aborted) setLoadError(errorMessage(error));
      });
    return () => controller.abort();
  }, [attempt]);

  useEffect(() => {
    document.title = `ShopEase - ${pageTitles[pathname] ?? 'Home'}`;
    const section = document.getElementById(pathname.slice(1));
    if (section) section.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [pathname, key, catalog]);

  if (loadError) {
    return (
      <main className="container py-5">
        <p role="alert">{loadError}</p>
        <button className="btn btn-primary" onClick={() => setAttempt(n => n + 1)}>Try again</button>
      </main>
    );
  }

  if (!catalog || !cart) {
    return <main className="container py-5" role="status">Loading ShopEase…</main>;
  }

  const { items, summary: totals } = cart;
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);

  // Serialize rapid clicks and quantity edits against the latest server version.
  async function updateCart(change, product = null) {
    setSaving(true);
    setCartMessage(null);
    setCartError('');
    const previous = pendingCart.current || Promise.resolve(cart);
    const request = previous.then(current => shop.saveCart(change(current.items), current.version));
    pendingCart.current = request;
    try {
      const updated = await request;
      setCart(updated);
      if (pendingCart.current === request) setCartMessage(product);
    } catch (error) {
      setCartError(errorMessage(error));
    } finally {
      if (pendingCart.current === request) {
        pendingCart.current = null;
        setSaving(false);
      }
    }
  }

  function addToCart(product) {
    updateCart(current => {
      const existing = current.find(item => item.id === product.id);
      if (!existing) return [...current, { id: product.id, quantity: 1 }];
      return current.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
    }, product);
  }

  function changeQuantity(id, quantity) {
    updateCart(current => current.map(item => item.id === id ? { ...item, quantity } : item));
  }

  function removeFromCart(id) {
    updateCart(current => current.filter(item => item.id !== id));
  }

  async function placeOrder(delivery) {
    setSaving(true);
    try {
      const result = await shop.checkout(delivery, cart.version);
      setCart(result.cart);
      setCartMessage(null);
      return result;
    } finally {
      setSaving(false);
    }
  }

  const storefront = (
    <Storefront
      products={catalog.products}
      reviews={catalog.reviews}
      onAddToCart={addToCart}
      cartMessage={cartMessage}
      addedQuantity={items.find(item => item.id === cartMessage?.id)?.quantity}
    />
  );

  return (
    <>
      <Navbar itemCount={itemCount} />
      {cartError && (
        <div className="container alert alert-danger mt-3" role="alert">
          {cartError}
          <button className="btn btn-link" onClick={() => window.location.reload()}>Refresh cart</button>
        </div>
      )}
      <Routes>
        <Route path="/" element={storefront} />
        <Route path="/products" element={storefront} />
        <Route path="/reviews" element={storefront} />
        <Route path="/cart" element={
          <Cart items={items} totals={totals} saving={saving} onQuantityChange={changeQuantity} onRemove={removeFromCart} />
        } />
        <Route path="/checkout" element={
          <Checkout items={items} totals={totals} saving={saving} onOrder={placeOrder} />
        } />
        <Route path="/login" element={<AuthForm key="login" />} />
        <Route path="/signup" element={<AuthForm key="signup" isSignup />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
