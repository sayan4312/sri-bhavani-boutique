'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

export function AuthCard({ onClose, initialMode = 'login' }) {
  const [mode, setMode] = useState(initialMode);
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
            {notice}{' '}
            <Link href="/wishlist" onClick={() => onClose && onClose()}>
              View wishlist →
            </Link>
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
  );
}

export function openLoginModal() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('sb:open-login'));
  }
}

export default function LoginModalHost() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    function handleOpen() {
      setOpen(true);
    }

    function handleLinkClick(event) {
      if (event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const anchor = event.target && event.target.closest ? event.target.closest('a[href]') : null;
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (href === '/login' && pathname !== '/login') {
        event.preventDefault();
        setOpen(true);
      }
    }

    window.addEventListener('sb:open-login', handleOpen);
    document.addEventListener('click', handleLinkClick);
    return () => {
      window.removeEventListener('sb:open-login', handleOpen);
      document.removeEventListener('click', handleLinkClick);
    };
  }, [pathname]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    function handleKeyDown(event) {
      if (event.key === 'Escape') setOpen(false);
    }

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  if (!open) return null;

  return (
    <div
      className="sb-auth-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Sign in to Sri Bhavani Designer Boutique"
      onClick={event => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <div className="sb-auth-modal-dialog">
        <button
          type="button"
          className="sb-auth-modal-close"
          aria-label="Close sign in"
          onClick={() => setOpen(false)}
        >
          ×
        </button>
        <AuthCard onClose={() => setOpen(false)} />
      </div>
    </div>
  );
}
