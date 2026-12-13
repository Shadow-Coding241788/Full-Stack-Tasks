import React, { useState } from 'react';
import { Link } from 'react-router-dom';

const emailStorageKey = 'shopease-lab-11-remembered-email';

function readRememberedEmail() {
  try {
    return localStorage.getItem(emailStorageKey) ?? '';
  } catch {
    return '';
  }
}

const nameField = { name: 'name', label: 'Full Name', type: 'text', autoComplete: 'name' };
const emailField = { name: 'email', label: 'Email Address', type: 'email', autoComplete: 'email' };
const passwordField = { name: 'password', label: 'Password', type: 'password' };
const confirmField = { name: 'confirmation', label: 'Confirm Password', type: 'password', autoComplete: 'new-password' };

export default function AuthForm({ isSignup = false }) {
  const [form, setForm] = useState(() => {
    const email = isSignup ? '' : readRememberedEmail();
    return { name: '', email, password: '', confirmation: '', checked: Boolean(email) };
  });
  const [feedback, setFeedback] = useState(null);

  const fields = isSignup
    ? [nameField, emailField, { ...passwordField, autoComplete: 'new-password' }, confirmField]
    : [emailField, { ...passwordField, autoComplete: 'current-password' }];

  function handleChange(event) {
    const { name, type, checked, value } = event.target;
    setForm(previous => ({ ...previous, [name]: type === 'checkbox' ? checked : value }));
    setFeedback(null);
  }

  function handleSubmit(event) {
    event.preventDefault();

    if (isSignup && form.password !== form.confirmation) {
      setFeedback({ error: true, message: 'Passwords do not match.' });
      return;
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

    setForm(previous => ({ ...previous, password: '', confirmation: '' }));
    setFeedback({ error: false, message: isSignup ? 'Demo sign-up complete.' : 'Demo login complete.' });
  }

  return (
    <main className="auth-page py-5">
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-7 col-lg-5">
            <div className="card shadow border-0 p-4">
              <h1 className="h2 text-center fw-bold mb-2">{isSignup ? 'Create Account' : 'Welcome Back'}</h1>
              <p className="text-center text-muted mb-4">
                {isSignup ? 'Demo sign-up' : 'Demo login'}. Use sample credentials.
              </p>

              <form onSubmit={handleSubmit}>
                {fields.map(field => (
                  <div key={field.name} className="mb-3">
                    <label className="form-label" htmlFor={`auth-${field.name}`}>{field.label}</label>
                    <input
                      type={field.type}
                      className="form-control"
                      id={`auth-${field.name}`}
                      name={field.name}
                      autoComplete={field.autoComplete}
                      required
                      value={form[field.name]}
                      onChange={handleChange}
                      aria-invalid={field.name === 'confirmation' && feedback?.error ? true : undefined}
                    />
                  </div>
                ))}
                <div className="form-check mb-3">
                  <input
                    type="checkbox"
                    className="form-check-input"
                    id="auth-checked"
                    name="checked"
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
                <button type="submit" className="btn btn-primary w-100">{isSignup ? 'Sign Up' : 'Login'}</button>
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
