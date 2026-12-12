'use client';

import Link from 'next/link';
import { AuthCard } from '../components/LoginModal';

export default function LoginPage() {
  return (
    <main className="sb-auth-page">
      <div className="sb-auth-shell">
        <Link className="sb-auth-brand" href="/" aria-label="Sri Bhavani Designer Boutique home">
          <span>Sri Bhavani</span>
          <small>Designer Boutique</small>
        </Link>

        <AuthCard />

        <Link className="sb-auth-back" href="/">← Return to boutique</Link>
      </div>
    </main>
  );
}
