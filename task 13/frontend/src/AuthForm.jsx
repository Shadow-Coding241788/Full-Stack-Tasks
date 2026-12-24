import React, { useState } from 'react';
import { Link } from 'react-router-dom';

import { shop } from './shop.js';
import { errorMessage } from './api.mjs';

const emailStorageKey = 'shopease-task-13-remembered-email';

function readRememberedEmail() {
  try {
    return localStorage.getItem(emailStorageKey) ?? '';
  } catch {
    return '';
  }
}

const nameField = { name: 'name', label: 'Full Name', type: 'text', minLength: 2, autoComplete: 'name' };
const emailField = { name: 'email', label: 'Email Address', type: 'email', autoComplete: 'email' };
const passwordField = { name: 'password', label: 'Password', type: 'password', minLength: 8 };
const confirmField = { name: 'confirmation', label: 'Confirm Password', type: 'password', minLength: 8, autoComplete: 'new-password' };

export default function AuthForm({ isSignup = false }) {
  const [form, setForm] = useState(() => {
    const email = isSignup ? '' : readRememberedEmail();
    return { name: '', email, password: '', confirmation: '', checked: Boolean(email) };
  });
  const [feedback, setFeedback] = useState(null);

  const [submitting, setSubmitting] = useState(false);
  const fields = isSignup
    ? [nameField, emailField, { ...passwordField, autoComplete: 'new-password' }, confirmField]
    : [emailField, { ...passwordField, autoComplete: 'current-password' }];

  function handleChange(event) {
    const { name, type, checked, value } = event.target;
    setForm(previous => ({ ...previous, [name]: type === 'checkbox' ? checked : value }));
    setFeedback(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    if (isSignup && form.password !== form.confirmation) {
      setFeedback({ error: true, message: 'Passwords do not match.' });
      return;
    }

    setSubmitting(true);
    setFeedback(null);
    try {
      const user = isSignup
        ? await shop.signup(form.name.trim(), form.email.trim(), form.password)
        : await shop.login(form.email.trim(), form.password);
      setFeedback({
        error: false,
        message: isSignup ? 'Account created. You can now log in.' : `Welcome back, ${user.fullName}!`,
      });
      setForm(previous => ({ ...previous, password: '', confirmation: '' }));
    } catch (error) {
      setFeedback({ error: true, message: errorMessage(error) });
      return;
    } finally {
      setSubmitting(false);
    }

    if (!isSignup) {
      try {
        if (form.checked) {
          localStorage.setItem(emailStorageKey, form.email);
        } else {
          localStorage.removeItem(emailStorageKey);
        }
      } catch {
        // The form still works when browser storage is unavailable.
      }
    }
  }

  return (
    <main className="auth-page py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-7 col-lg-5">
            <div className="card shadow border-0 p-4">
              <h1 className="h2 text-center fw-bold mb-2">{isSignup ? 'Create Account' : 'Welcome Back'}</h1>
              <p className="text-center text-muted mb-4">
                {isSignup ? 'Use a sample password of at least 8 characters.' : 'Log in with your ShopEase account.'}
              </p>

              <form onSubmit={handleSubmit}>
                {fields.map(field => (
                  <div key={field.name} className="mb-3">
                    <label className="form-label" htmlFor={`auth-${field.name}`}>{field.label}</label>
                    <input
                      type={field.type}
                      minLength={field.minLength}
                      disabled={submitting}
                      className="form-control"
                      id={`auth-${field.name}`}
                      name={field.name}
                      autoComplete={field.autoComplete}
                      required
                      value={form[field.name]}
                      onChange={handleChange}
                      aria-invalid={field.name === 'confirmation' && feedback?.error && form.password !== form.confirmation ? true : undefined}
                    />
                  </div>
                ))}
                <div className="form-check mb-3">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="auth-checked"
                    name="checked"
                    disabled={submitting}
                    checked={form.checked}
                    onChange={handleChange}
                    required={isSignup}
                  />
                  <label className="form-check-label" htmlFor="auth-checked">
                    {isSignup ? 'I agree to the terms and conditions' : 'Remember my email'}
                  </label>
                </div>
                {feedback && (
                  <p className={`alert alert-${feedback.error ? 'danger' : 'success'}`} role="status">
                    {feedback.message}
                  </p>
                )}
                <button type="submit" disabled={submitting} className="btn btn-primary w-100">{submitting ? 'Please wait…' : isSignup ? 'Sign Up' : 'Login'}</button>
              </form>

              <p className="text-center mt-4 mb-0">
                {isSignup ? 'Already have an account? ' : "Don't have an account? "}
                <Link to={isSignup ? '/login' : '/signup'}>{isSignup ? 'Login' : 'Create Account'}</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
