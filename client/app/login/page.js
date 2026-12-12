'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function LoginPage() {
  const [mode, setMode] = useState('login');
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState('');

  function submit(event) {
    event.preventDefault();
    setNotice(
      mode === 'login'
        ? 'Signed in (preview). Your saved designs and bag stay in this browser.'
        : 'Account created (preview). Your saved designs and bag stay in this browser.'
    );
  }

  return (
    <main className="sb-auth-page">
      <div className="sb-auth-shell">
        <Link className="sb-auth-brand" href="/" aria-label="Sri Bhavani Designer Boutique home">
          <span>Sri Bhavani</span>
          <small>Designer Boutique</small>
        </Link>

        <section className="sb-auth-card" aria-label={mode === 'login' ? 'Sign in' : 'Create account'}>
          <div className="sb-auth-media">
            <img
              src="/brand/login-editorial.webp"
              alt="Hand-embroidered maroon bridal blouse on a vintage dress form at Sri Bhavani Designer Boutique"
            />
          </div>

          <div className="sb-auth-body">
            <header className="sb-auth-head">
              <h1>{mode === 'login' ? 'Welcome back' : 'Create account'}</h1>
              <p>
                {mode === 'login'
                  ? 'Sign in to view your wishlist and pickup orders.'
                  : 'Save your favourite designs for in-store pickup.'}
              </p>
            </header>

            <form className="sb-auth-form" onSubmit={submit}>
              {mode === 'register' && (
                <label>
                  <span>Full name</span>
                  <input name="name" type="text" autoComplete="name" placeholder="Your name" required />
                </label>
              )}

              <label>
                <span>Email</span>
                <input name="email" type="email" autoComplete="email" placeholder="name@example.com" required />
              </label>

              <label>
                <span>Password</span>
                <div className="sb-auth-password">
                  <input
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                    placeholder="Enter password"
                    required
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(value => !value)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? 'Hide' : 'Show'}
                  </button>
                </div>
              </label>

              <button type="submit" className="sb-auth-submit">
                {mode === 'login' ? 'Sign in' : 'Create account'}
              </button>
            </form>

            {notice && (
              <p className="sb-auth-notice" role="status">
                {notice} <Link href="/wishlist">View wishlist →</Link>
              </p>
            )}

            <footer className="sb-auth-switch">
              <span>{mode === 'login' ? 'New to Sri Bhavani?' : 'Already have an account?'}</span>
              <button
                type="button"
                onClick={() => {
                  setMode(mode === 'login' ? 'register' : 'login');
                  setNotice('');
                }}
              >
                {mode === 'login' ? 'Create account' : 'Sign in'}
              </button>
            </footer>
          </div>
        </section>

        <Link className="sb-auth-back" href="/">← Return to boutique</Link>
      </div>
    </main>
  );
}
