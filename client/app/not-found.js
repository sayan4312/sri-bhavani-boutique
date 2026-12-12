import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="not-found-page">
      <Link className="store-logo" href="/">
        <span>Sri Bhavani</span>
        <small>Designer Boutique</small>
      </Link>
      <p className="not-found-code">404</p>
      <h1>This page has wandered off.</h1>
      <p>We couldn&apos;t find what you were looking for.</p>
      <form action="/collections/new-arrivals">
        <label className="sr-only" htmlFor="not-found-search">Search designs</label>
        <input id="not-found-search" name="q" placeholder="Search designs" />
        <button type="submit">Search →</button>
      </form>
      <nav aria-label="Helpful links">
        <Link href="/">Home</Link>
        <Link href="/collections/new-arrivals">Collections</Link>
        <Link href="/contact">Contact</Link>
      </nav>
    </main>
  );
}
