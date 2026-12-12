'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [showPassword, setShowPassword] = useState(false);
  const [notice, setNotice] = useState('');

  function submitCredentials(event) {
    event.preventDefault();
    router.push('/admin');
  }

  return (
    <main className="sb-auth-page">
      <div className="sb-auth-shell">
        <Link className="sb-auth-brand" href="/" aria-label="Sri Bhavani Designer Boutique home">
          <span>Sri Bhavani</span>
          <small>Boutique Workspace</small>
        </Link>

        <section className="sb-auth-card" aria-label="Admin sign in">
          <div className="sb-auth-media">
            <img
              src="/brand/login-editorial.webp"
              alt="Hand-embroidered maroon bridal blouse on a vintage dress form at Sri Bhavani Designer Boutique"
            />
          </div>

          <div className="sb-auth-body">
            <header className="sb-auth-head">
              <h1>Admin sign in</h1>
              <p>Manage pickup orders, designs, and store details.</p>
            </header>

            <form className="sb-auth-form" onSubmit={submitCredentials}>
              <label>
                <span>Email</span>
                <input type="email" autoComplete="username" placeholder="boutique@example.com" required />
              </label>

              <label>
                <span>Password</span>
                <div className="sb-auth-password">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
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

              <button className="sb-auth-submit" type="submit">
                Continue to workspace
              </button>
            </form>

            {notice && <p className="sb-auth-notice" role="status">{notice}</p>}

            <footer className="sb-auth-switch">
              <button
                type="button"
                onClick={() => setNotice('This workspace is a local preview without live authentication.')}
              >
                Need help signing in?
              </button>
            </footer>
          </div>
        </section>

        <Link className="sb-auth-back" href="/">← Return to storefront</Link>
      </div>
    </main>
  );
}
