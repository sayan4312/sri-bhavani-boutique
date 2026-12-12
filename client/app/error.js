'use client';

import Link from 'next/link';

export default function ErrorPage({ reset }) {
  return (
    <main className="system-state-page">
      <Link className="store-logo" href="/">
        <span>Sri Bhavani</span>
        <small>Designer Boutique</small>
      </Link>
      <p className="eyebrow dark-eyebrow">A brief pause</p>
      <h1>Something needs a moment.</h1>
      <p>We couldn&apos;t load this page just now. Your saved designs are still here.</p>
      <div>
        <button className="outline-button" type="button" onClick={reset}>Try again</button>
        <Link className="text-button detail-link" href="/">Return home</Link>
      </div>
    </main>
  );
}
