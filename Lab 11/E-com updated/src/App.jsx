import React, { useEffect, useState } from 'react';
import { Link, Navigate, NavLink, Route, Routes, useLocation } from 'react-router-dom';
import AuthForm from './AuthForm.jsx';
import Cart from './Cart.jsx';
import Checkout from './Checkout.jsx';
import Storefront from './Storefront.jsx';
import { products } from './catalog.js';

const cartStorageKey = 'shopease-lab-11-cart';

function readCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(cartStorageKey));
    const quantities = products.map(({ id }) => [id, savedCart?.[id]]);
    return Object.fromEntries(
      quantities.filter(([, quantity]) => Number.isSafeInteger(quantity) && quantity > 0),
    );
  } catch {
    return {};
  }
}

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
  const [cart, setCart] = useState(readCart);
  const [cartMessage, setCartMessage] = useState(null);
  const { pathname, key } = useLocation();

  useEffect(() => {
    try {
      localStorage.setItem(cartStorageKey, JSON.stringify(cart));
    } catch {
      // The cart still works in memory when browser storage is unavailable.
    }
  }, [cart]);

  useEffect(() => {
    document.title = `ShopEase - ${pageTitles[pathname] ?? 'Home'}`;
    const section = document.getElementById(pathname.slice(1));

    if (section) {
      section.scrollIntoView();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, key]);

  const items = products.filter(({ id }) => cart[id]).map(product => ({
    ...product,
    quantity: cart[product.id],
  }));
  const itemCount = items.reduce((count, item) => count + item.quantity, 0);
  const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
  const shipping = items.length > 0 ? 10 : 0;
  const totals = { subtotal, shipping, total: subtotal + shipping };

  function addToCart(product) {
    setCart(previous => ({ ...previous, [product.id]: (previous[product.id] ?? 0) + 1 }));
    setCartMessage({ id: product.id, name: product.name });
  }

  function changeQuantity(id, quantity) {
    setCart(previous => ({ ...previous, [id]: quantity }));
  }

  function removeFromCart(id) {
    setCart(previous => {
      const nextCart = { ...previous };
      delete nextCart[id];
      return nextCart;
    });
    setCartMessage(null);
  }

  function clearCart() {
    setCart({});
    setCartMessage(null);
  }

  const storefront = (
    <Storefront
      onAddToCart={addToCart}
      cartMessage={cartMessage}
      addedQuantity={cartMessage ? cart[cartMessage.id] : 0}
    />
  );

  return (
    <>
      <Navbar itemCount={itemCount} />
      <Routes>
        <Route path="/" element={storefront} />
        <Route path="/products" element={storefront} />
        <Route path="/reviews" element={storefront} />
        <Route path="/cart" element={
          <Cart items={items} totals={totals} onQuantityChange={changeQuantity} onRemove={removeFromCart} />
        } />
        <Route path="/checkout" element={<Checkout items={items} totals={totals} onOrder={clearCart} />} />
        <Route path="/login" element={<AuthForm key="login" />} />
        <Route path="/signup" element={<AuthForm key="signup" isSignup />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}
