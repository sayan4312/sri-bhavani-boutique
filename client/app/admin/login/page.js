'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [notice, setNotice] = useState('');

  function submitCredentials(event) {
    event.preventDefault();
    router.push('/admin');
  }

  return (
    <main className="sb-auth-page">
      <div className="sb-auth-wrap">
        <Link className="sb-auth-brand" href="/">
          <span>Sri Bhavani</span>
          <small>Boutique Admin</small>
        </Link>

        <section className="sb-auth-card" aria-label="Admin sign in">
          <h1>Admin Sign In</h1>
          <form className="sb-auth-form" onSubmit={submitCredentials}>
            <label>
              <span>Email</span>
              <input type="email" autoComplete="username" placeholder="boutique@example.com" required />
            </label>
            <label>
              <span>Password</span>
              <input type="password" autoComplete="current-password" placeholder="••••••••" required />
            </label>
            <button className="sb-auth-submit" type="submit">
              Open Dashboard
            </button>
          </form>

          {notice && <p className="sb-auth-notice" role="status">{notice}</p>}

          <p className="sb-auth-switch">
            <button
              type="button"
              onClick={() => setNotice('This admin workspace is a local preview without live authentication.')}
            >
              Forgot password?
            </button>
          </p>
        </section>

        <Link className="sb-auth-back" href="/">← Back to storefront</Link>
      </div>
    </main>
  );
}
