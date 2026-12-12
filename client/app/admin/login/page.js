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
    <main className="admin-login-page">
      <form className="admin-login-card" onSubmit={submitCredentials}>
        <Link className="sb-admin-wordmark sb-login-wordmark" href="/">
          <span>Sri Bhavani</span>
          <small>Designer Boutique</small>
        </Link>
        <p className="admin-label">Boutique Workspace</p>
        <h1>Sign in</h1>
        <label>
          Email address
          <input type="email" autoComplete="username" placeholder="boutique@example.com" required />
        </label>
        <label>
          Password
          <input type="password" autoComplete="current-password" required />
        </label>
        <button className="sb-admin-primary-btn sb-login-submit" type="submit">
          Open workspace
        </button>
        <button
          className="forgot-button"
          type="button"
          onClick={() => setNotice('This workspace is a local preview without live authentication.')}
        >
          Forgot password?
        </button>
        {notice && <p className="admin-login-message" role="status">{notice}</p>}
      </form>
    </main>
  );
}
