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
        ? 'Signed in (preview). Your wishlist and pickup bag stay saved in this browser.'
        : 'Account created (preview). Your wishlist and pickup bag stay saved in this browser.'
    );
  }

  return (
    <main className="sb-auth-page">
      <div className="sb-auth-wrap">
        <Link className="sb-auth-brand" href="/" aria-label="Return to Sri Bhavani Designer Boutique">
          <span>Sri Bhavani</span>
          <small>Designer Boutique</small>
        </Link>

        <section className="sb-auth-card" aria-label={mode === 'login' ? 'Sign in' : 'Create account'}>
          <h1>{mode === 'login' ? 'Sign in' : 'Create account'}</h1>

          <form className="sb-auth-form" onSubmit={submit}>
            {mode === 'register' && (
              <label>
                <span>Name</span>
                <input name="name" type="text" autoComplete="name" placeholder="Your name" required />
              </label>
            )}

            <label>
              <span>Email</span>
              <input name="email" type="email" autoComplete="email" placeholder="you@example.com" required />
            </label>

            <label>
              <span>Password</span>
              <div className="sb-auth-password">
                <input
                  name="password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                  placeholder="••••••••"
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
              {notice} <Link href="/wishlist">Wishlist →</Link>
            </p>
          )}

          <p className="sb-auth-switch">
            {mode === 'login' ? 'New here?' : 'Already have an account?'}{' '}
            <button
              type="button"
              onClick={() => {
                setMode(mode === 'login' ? 'register' : 'login');
                setNotice('');
              }}
            >
              {mode === 'login' ? 'Create account' : 'Sign in'}
            </button>
          </p>
        </section>

        <Link className="sb-auth-back" href="/">← Back to boutique</Link>
      </div>
    </main>
  );
}
