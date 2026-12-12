'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import useStoredItems, { BAG_KEY, WISHLIST_KEY, useCatalogDesigns } from './useStoredItems';
import CookieNotice from './CookieNotice';
import { directionsUrl, phoneHref, phoneLabel, pickupAddressText, pickupLocationLabel, storeSettings, whatsappPrefillUrl } from '../storeSettings';
import { collectionRoutes, collectionSlugFor, popularSearches, searchProducts, suggestCorrection } from '../catalogData';

const money = amount => Number(amount) === 0 ? 'Price on request' : `Rs. ${Number(amount).toLocaleString('en-IN')}`;
const titleCase = value => value.replace(/-/g, ' ').replace(/\b\w/g, char => char.toUpperCase());
function StoreHeader() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [bag] = useStoredItems(BAG_KEY);
  const [wishlist] = useStoredItems(WISHLIST_KEY);
  const bagCount = bag.reduce((count, item) => count + (Number(item.quantity) || 1), 0);
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [menuOpen]);
  return <header className="store-header"><button className="store-menu-trigger" type="button" aria-expanded={menuOpen} aria-label={menuOpen?'Close menu':'Open menu'} onClick={()=>setMenuOpen(!menuOpen)}>{menuOpen?'×':'☰'}</button><Link className="store-logo" href="/"><span>Sri Bhavani</span><small>Designer Boutique</small></Link><nav aria-label="Store navigation"><Link href="/search">Search</Link><Link href="/collections/new-arrivals">Shop</Link><Link href="/atelier">Our Craft</Link><Link href="/stores">Visit and pickup</Link><Link href="/contact">Contact</Link></nav><div className="store-header-actions"><Link href="/login">Account</Link><Link href="/wishlist">Wishlist ({wishlist.length})</Link><Link href="/cart">Bag ({bagCount})</Link></div><div className={`store-mobile-menu ${menuOpen?'open':''}`} aria-hidden={!menuOpen}><button className="mobile-close" type="button" aria-label="Close menu" onClick={()=>setMenuOpen(false)}><span/><span/></button><nav aria-label="Mobile store navigation"><Link href="/search" onClick={()=>setMenuOpen(false)}>Search designs</Link><Link href="/collections/new-arrivals" onClick={()=>setMenuOpen(false)}>Shop collections</Link><Link href="/atelier" onClick={()=>setMenuOpen(false)}>Our craft</Link><Link href="/stores" onClick={()=>setMenuOpen(false)}>Visit and pickup</Link><Link href="/contact" onClick={()=>setMenuOpen(false)}>Contact</Link></nav><div className="mobile-utilities"><Link href="/login" onClick={()=>setMenuOpen(false)}>Account</Link><Link href="/wishlist" onClick={()=>setMenuOpen(false)}>Wishlist ({wishlist.length})</Link><Link href="/cart" onClick={()=>setMenuOpen(false)}>Bag ({bagCount})</Link></div><Link className="button button-dark" href="/collections/new-arrivals" onClick={()=>setMenuOpen(false)}>Shop collections</Link></div></header>;
}

function DesignPhoto({ product, className = '' }) {
  return (
    <div className={`sb-photo-placeholder ${className}`}>
      {product?.image ? <img src={product.image} alt={product.name} loading="lazy" /> : <span>Photo coming soon</span>}
    </div>
  );
}

function ProductCard({ product, onToggle, saved = false }) {
  return (
    <article className="cat-card">
      <div className="cat-card-media">
        <Link href={`/products/${product.slug}`} className="cat-card-media-link" aria-label={product.name}>
          {product?.image ? (
            <img src={product.image} alt={product.name} loading="lazy" />
          ) : (
            <div className="cat-photo-empty">
              <span>Photo coming soon</span>
            </div>
          )}
        </Link>
        <span className="cat-card-badge">{product.type}</span>
        {onToggle && (
          <button
            className={`cat-card-save ${saved ? 'is-saved' : ''}`}
            type="button"
            onClick={() => onToggle(product)}
            aria-pressed={saved}
            aria-label={`${saved ? 'Remove' : 'Add'} ${product.name} ${saved ? 'from' : 'to'} wishlist`}
          >
            {saved ? '♥' : '♡'}
          </button>
        )}
      </div>
      <Link href={`/products/${product.slug}`} className="cat-card-body">
        <p className="cat-card-cat">{product.category}</p>
        <h3>{product.name}</h3>
        <p className="cat-card-meta">{product.workType} · {product.fabric} · {product.color}</p>
        <div className="cat-card-footer">
          <span className="cat-card-price">{money(product.price)}</span>
          <span className="cat-card-cta">View →</span>
        </div>
      </Link>
    </article>
  );
}

const colorSwatches = {
  Maroon: '#6B1E2E',
  Emerald: '#1F4D45',
  Gold: '#B08D57',
  Red: '#A52A2A',
  Blush: '#D9A5A1',
  Green: '#4E6A50',
  Blue: '#486B91',
  Purple: '#70527D'
};

function CatalogueFilterDrawer({ open, onClose, filters, setFilters, clearFilters, categories, workTypes, fabrics, colors, occasions, ages, resultCount }) {
  if (!open) return null;
  const field = (key, label, options) => (
    <label className="cat-filter-field" key={key}>
      <span>{label}</span>
      <select
        value={filters[key]}
        onChange={event => setFilters(current => ({ ...current, [key]: event.target.value }))}
      >
        <option value="">All {label.toLowerCase()}</option>
        {options.map(option => <option key={option} value={option}>{option}</option>)}
      </select>
    </label>
  );

  return (
    <div className="cat-drawer-backdrop" onClick={onClose}>
      <aside className="cat-drawer" role="dialog" aria-modal="true" aria-label="Filter designs" onClick={event => event.stopPropagation()}>
        <div className="cat-drawer-head">
          <div>
            <p className="cat-drawer-eyebrow">Refine Catalogue</p>
            <h2>Filter Designs</h2>
          </div>
          <button type="button" className="cat-drawer-close" aria-label="Close filters" onClick={onClose}>×</button>
        </div>

        <div className="cat-drawer-body">
          {field('category', 'Collection', categories)}
          {field('work', 'Work type', workTypes)}
          {field('fabric', 'Fabric', fabrics)}
          <div className="cat-filter-field">
            <span>Color</span>
            <div className="cat-color-grid">
              {colors.map(color => (
                <button
                  type="button"
                  key={color}
                  aria-pressed={filters.color === color}
                  className={filters.color === color ? 'is-active' : ''}
                  onClick={() => setFilters(current => ({ ...current, color: current.color === color ? '' : color }))}
                >
                  <i style={{ backgroundColor: colorSwatches[color] || '#B08D57' }} aria-hidden="true" />
                  {color}
                </button>
              ))}
            </div>
          </div>
          {field('occasion', 'Occasion', occasions)}
          {ages.length > 0 && field('age', 'Kids age', ages)}
        </div>

        <div className="cat-drawer-foot">
          <button type="button" className="cat-btn-ghost" onClick={clearFilters}>Clear all</button>
          <button type="button" className="cat-btn-primary" onClick={onClose}>Show {resultCount} designs</button>
        </div>
      </aside>
    </div>
  );
}

function ProductListing({ category = 'New Arrivals', initialQuery = '' }) {
  const [products] = useCatalogDesigns();
  const [query, setQuery] = useState(initialQuery);
  const [debouncedQuery, setDebouncedQuery] = useState(initialQuery);
  const [filterOpen, setFilterOpen] = useState(false);
  const [sort, setSort] = useState('newest');
  const [visibleCount, setVisibleCount] = useState(18);
  const [filters, setFilters] = useState({ category: '', work: '', fabric: '', color: '', occasion: '', age: '', type: '' });
  const [wishlist, setWishlist] = useStoredItems(WISHLIST_KEY);
  const loadMoreRef = useRef(null);
  const hasRestoredUrl = useRef(false);

  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('q') || initialQuery;
      setQuery(q);
      setDebouncedQuery(q);
      setFilters(current => ({
        ...current,
        category: params.get('category') || '',
        work: params.get('work') || '',
        fabric: params.get('fabric') || '',
        color: params.get('color') || '',
        occasion: params.get('occasion') || '',
        age: params.get('age') || '',
        type: params.get('type') || ''
      }));
      setSort(params.get('sort') || 'newest');
    } finally {
      hasRestoredUrl.current = true;
    }
  }, [initialQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebouncedQuery(query), 150);
    return () => window.clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!hasRestoredUrl.current) return;
    const params = new URLSearchParams();
    if (query.trim()) params.set('q', query.trim());
    Object.entries(filters).forEach(([key, value]) => { if (value) params.set(key, value); });
    if (sort !== 'newest') params.set('sort', sort);
    const suffix = params.toString();
    window.history.replaceState({ ...window.history.state }, '', `${window.location.pathname}${suffix ? `?${suffix}` : ''}`);
  }, [query, filters, sort]);

  useEffect(() => {
    document.body.style.overflow = filterOpen ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [filterOpen]);

  const searchMatches = useMemo(() => (debouncedQuery ? searchProducts(debouncedQuery, products) : products), [debouncedQuery, products]);
  const correction = useMemo(() => suggestCorrection(debouncedQuery, products), [debouncedQuery, products]);

  const filteredProducts = useMemo(() => {
    const categoryProducts = category === 'New Arrivals'
      ? searchMatches
      : searchMatches.filter(product => product.category.toLowerCase() === category.toLowerCase());
    const result = categoryProducts.filter(product =>
      (!filters.category || product.category === filters.category) &&
      (!filters.work || product.workType === filters.work) &&
      (!filters.fabric || product.fabric === filters.fabric) &&
      (!filters.color || product.color === filters.color) &&
      (!filters.occasion || product.occasion === filters.occasion) &&
      (!filters.age || product.age.includes(filters.age)) &&
      (!filters.type || product.type === filters.type)
    );
    if (sort === 'name') result.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'name-desc') result.sort((a, b) => b.name.localeCompare(a.name));
    return result;
  }, [category, searchMatches, filters, sort]);

  useEffect(() => {
    if (!loadMoreRef.current || visibleCount >= filteredProducts.length) return undefined;
    const observer = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting) setVisibleCount(current => Math.min(current + 12, filteredProducts.length));
    }, { rootMargin: '320px' });
    observer.observe(loadMoreRef.current);
    return () => observer.disconnect();
  }, [visibleCount, filteredProducts.length]);

  useEffect(() => setVisibleCount(18), [debouncedQuery, filters, category]);

  function toggleQuickFilter(key, value) {
    setFilters(current => ({ ...current, [key]: current[key] === value ? '' : value }));
  }

  function clearFilters() {
    setFilters({ category: '', work: '', fabric: '', color: '', occasion: '', age: '', type: '' });
    setSort('newest');
  }

  function toggleWishlist(product) {
    setWishlist(items => (items.some(item => item.slug === product.slug)
      ? items.filter(item => item.slug !== product.slug)
      : [...items, product]));
  }

  const activeFilters = Object.entries(filters).filter(([, value]) => Boolean(value));
  const categories = [...new Set(products.map(product => product.category))];
  const workTypes = [...new Set(products.map(product => product.workType))];
  const fabrics = [...new Set(products.map(product => product.fabric))];
  const colors = [...new Set(products.map(product => product.color))];
  const occasions = [...new Set(products.map(product => product.occasion))];
  const ages = [...new Set(products.flatMap(product => product.age))];
  const visibleProducts = filteredProducts.slice(0, visibleCount);

  const quickChips = [
    ['work', 'Maggam work', 'Maggam'],
    ['work', 'Zardosi work', 'Zardosi'],
    ['work', 'Hand embroidery', 'Hand embroidery'],
    ['work', 'Computer embroidery', 'Computer embroidery'],
    ['fabric', 'Silk', 'Silk'],
    ['fabric', 'Pattu silk', 'Pattu silk'],
    ['color', 'Maroon', 'Maroon'],
    ['color', 'Emerald', 'Emerald']
  ];

  const collectionNav = [
    ['All Designs', '/collections/new-arrivals', 'New Arrivals'],
    ['Bridal Blouses', '/collections/bridal-blouses', 'Bridal Blouses'],
    ['Maggam & Embroidery', '/collections/maggam-hand-embroidery', 'Maggam & Hand Embroidery'],
    ['Kids Lehengas', '/collections/kids-pattu-lehengas', "Kids' Pattu Lehengas"],
    ['Designer Dresses', '/collections/designer-dresses', 'Designer Dresses'],
    ['Everyday Blouses', '/collections/everyday-blouses', 'Everyday Blouses']
  ];

  return (
    <>
      <StoreHeader />
      <main className="cat-page">
        <section className="cat-hero">
          <div className="cat-container">
            <p className="cat-breadcrumbs">
              <Link href="/">Home</Link> / <Link href="/collections/new-arrivals">Catalogue</Link>
              {category !== 'New Arrivals' && <> / <span>{category}</span></>}
            </p>
            <div className="cat-hero-row">
              <div>
                <p className="cat-eyebrow">Sri Bhavani Designer Boutique</p>
                <h1>{debouncedQuery ? `Results for “${debouncedQuery}”` : category === 'New Arrivals' ? 'Design Catalogue' : category}</h1>
              </div>
              <span className="cat-count-badge">{filteredProducts.length} {filteredProducts.length === 1 ? 'design' : 'designs'}</span>
            </div>

            <nav className="cat-collection-tabs" aria-label="Collections">
              {collectionNav.map(([label, href, match]) => (
                <Link
                  key={href}
                  href={href}
                  className={category === match ? 'is-active' : ''}
                >
                  {label}
                </Link>
              ))}
            </nav>
          </div>
        </section>

        <section className="cat-main cat-container">
          <div className="cat-toolbar">
            <div className="cat-search-box">
              <label className="sr-only" htmlFor="cat-search-input">Search designs</label>
              <input
                id="cat-search-input"
                type="search"
                value={query}
                onChange={event => setQuery(event.target.value)}
                onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }}
                placeholder="Search blouse, maggam, zardosi, pattu lehenga, ravika..."
                autoComplete="off"
              />
              {query && (
                <button type="button" className="cat-search-clear" onClick={() => setQuery('')} aria-label="Clear search">
                  Clear
                </button>
              )}
            </div>

            <div className="cat-toolbar-actions">
              <button
                type="button"
                className={`cat-filter-btn ${activeFilters.length ? 'has-active' : ''}`}
                aria-expanded={filterOpen}
                onClick={() => setFilterOpen(true)}
              >
                Filters{activeFilters.length ? ` (${activeFilters.length})` : ''}
              </button>
              <label className="cat-sort-wrap">
                <span>Sort</span>
                <select value={sort} onChange={event => setSort(event.target.value)}>
                  <option value="newest">Featured</option>
                  <option value="name">Name (A–Z)</option>
                  <option value="name-desc">Name (Z–A)</option>
                </select>
              </label>
            </div>
          </div>

          <div className="cat-chips" aria-label="Quick filters">
            {quickChips.map(([key, value, label]) => (
              <button
                type="button"
                key={label}
                aria-pressed={filters[key] === value}
                className={filters[key] === value ? 'is-active' : ''}
                onClick={() => toggleQuickFilter(key, value)}
              >
                {label}
              </button>
            ))}
          </div>

          {activeFilters.length > 0 && (
            <div className="cat-active-filters">
              {activeFilters.map(([key, value]) => (
                <button type="button" key={key} onClick={() => toggleQuickFilter(key, value)}>
                  {value} <span aria-hidden="true">×</span>
                </button>
              ))}
              <button type="button" className="cat-clear-link" onClick={clearFilters}>Clear all</button>
            </div>
          )}

          {correction && filteredProducts.length === 0 && (
            <p className="cat-did-you-mean">
              Did you mean{' '}
              <button type="button" onClick={() => { setQuery(correction); setDebouncedQuery(correction); }}>
                {correction}
              </button>
              ?
            </p>
          )}

          <div aria-live="polite">
            {visibleProducts.length ? (
              <div className="cat-grid">
                {visibleProducts.map(item => (
                  <ProductCard
                    key={item.slug}
                    product={item}
                    onToggle={toggleWishlist}
                    saved={wishlist.some(saved => saved.slug === item.slug)}
                  />
                ))}
              </div>
            ) : (
              <div className="cat-empty">
                <h2>No matching designs found.</h2>
                <p>Try clearing your filters or send us a reference photo on Instagram for a custom piece.</p>
                <div className="cat-empty-actions">
                  <button
                    type="button"
                    className="cat-btn-primary"
                    onClick={() => { setQuery(''); setDebouncedQuery(''); clearFilters(); }}
                  >
                    Reset search &amp; filters
                  </button>
                  <a className="cat-btn-ghost" href={storeSettings.instagramUrl} target="_blank" rel="noreferrer">
                    Message on Instagram
                  </a>
                </div>
              </div>
            )}
          </div>

          <div ref={loadMoreRef} aria-hidden="true" />
          {filteredProducts.length > visibleCount && (
            <button
              className="cat-load-more"
              type="button"
              onClick={() => setVisibleCount(count => Math.min(count + 12, filteredProducts.length))}
            >
              Load more · Showing {visibleCount} of {filteredProducts.length}
            </button>
          )}
        </section>

        <CatalogueFilterDrawer
          open={filterOpen}
          onClose={() => setFilterOpen(false)}
          filters={filters}
          setFilters={setFilters}
          clearFilters={clearFilters}
          categories={categories}
          workTypes={workTypes}
          fabrics={fabrics}
          colors={colors}
          occasions={occasions}
          ages={ages}
          resultCount={filteredProducts.length}
        />
      </main>
    </>
  );
}

function DesignOverview({ product, isSaved, onToggleWishlist, onShare }) {
  const trackRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);

  const slides = useMemo(() => {
    const uploaded = Array.isArray(product.images) && product.images.length
      ? product.images
      : product.image ? [product.image] : [];
    if (uploaded.length) {
      return uploaded.map((src, index) => ({ src, alt: `${product.name} (${index + 1})` }));
    }
    return [{ src: '', alt: product.name }];
  }, [product]);

  function scrollToSlide(index) {
    const clamped = Math.max(0, Math.min(slides.length - 1, index));
    setActiveSlide(clamped);
    const el = trackRef.current;
    if (el) el.scrollTo({ left: clamped * el.clientWidth, behavior: 'smooth' });
  }

  function handleScroll() {
    const el = trackRef.current;
    if (!el || !el.clientWidth) return;
    const idx = Math.round(el.scrollLeft / el.clientWidth);
    if (idx !== activeSlide) setActiveSlide(idx);
  }

  return (
    <div className="pdp-media-col">
      <div className={`pdp-gallery-grid ${slides.length > 1 ? 'has-thumbs' : ''}`}>
        {slides.length > 1 && (
          <div className="pdp-thumbs" role="tablist" aria-label="Product thumbnails">
            {slides.map((slide, index) => (
              <button
                key={`${product.slug}-thumb-${index}`}
                type="button"
                role="tab"
                aria-selected={activeSlide === index}
                aria-label={`View photo ${index + 1}`}
                className={`pdp-thumb ${activeSlide === index ? 'is-active' : ''}`}
                onClick={() => scrollToSlide(index)}
                onMouseEnter={() => scrollToSlide(index)}
              >
                {slide.src ? (
                  <img src={slide.src} alt="" />
                ) : (
                  <span>{index + 1}</span>
                )}
              </button>
            ))}
          </div>
        )}

        <div className="pdp-stage-wrap">
          <div className="pdp-stage-actions">
            <button
              type="button"
              className={`pdp-icon-btn ${isSaved ? 'is-saved' : ''}`}
              aria-label={isSaved ? 'Remove from wishlist' : 'Add to wishlist'}
              onClick={onToggleWishlist}
              title={isSaved ? 'Saved in wishlist' : 'Save to wishlist'}
            >
              {isSaved ? '♥' : '♡'}
            </button>
            <button
              type="button"
              className="pdp-icon-btn"
              aria-label="Share design"
              onClick={onShare}
              title="Share design"
            >
              ↗
            </button>
          </div>

          <div className="sb-gallery-stage pdp-stage">
            <div className="sb-gallery-track" ref={trackRef} onScroll={handleScroll}>
              {slides.map((slide, index) => (
                <div className="sb-gallery-slide" key={`${product.slug}-slide-${index}`}>
                  {slide.src ? (
                    <img src={slide.src} alt={slide.alt} />
                  ) : (
                    <div className="cat-photo-empty">
                      <span>Photo coming soon</span>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {slides.length > 1 && (
              <>
                <button
                  type="button"
                  className="sb-gallery-arrow is-prev"
                  aria-label="Previous photo"
                  disabled={activeSlide === 0}
                  onClick={() => scrollToSlide(activeSlide - 1)}
                >
                  ‹
                </button>
                <button
                  type="button"
                  className="sb-gallery-arrow is-next"
                  aria-label="Next photo"
                  disabled={activeSlide === slides.length - 1}
                  onClick={() => scrollToSlide(activeSlide + 1)}
                >
                  ›
                </button>
                <span className="sb-gallery-counter">{activeSlide + 1} / {slides.length}</span>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function ProductReviews({ slug, productName, onStatsChange }) {
  const storageKey = `sb-reviews-${slug}`;
  const [reviews, setReviews] = useState([]);
  const [formOpen, setFormOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [name, setName] = useState('');
  const [comment, setComment] = useState('');

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
      if (Array.isArray(saved)) setReviews(saved);
    } catch {
      setReviews([]);
    }
  }, [storageKey]);

  const avg = reviews.length
    ? (reviews.reduce((sum, item) => sum + item.rating, 0) / reviews.length).toFixed(1)
    : null;

  useEffect(() => {
    if (onStatsChange) onStatsChange({ count: reviews.length, avg });
  }, [reviews.length, avg, onStatsChange]);

  function submitReview(event) {
    event.preventDefault();
    if (!name.trim() || !comment.trim()) return;
    const entry = {
      id: Date.now(),
      name: name.trim(),
      rating,
      comment: comment.trim(),
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
    };
    const next = [entry, ...reviews];
    setReviews(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch {}
    setName('');
    setComment('');
    setRating(5);
    setFormOpen(false);
  }

  return (
    <section id="pdp-reviews" className="pdp-box sb-reviews" aria-label={`Reviews for ${productName}`}>
      <div className="sb-reviews-head">
        <div>
          <p className="pdp-box-title">Ratings &amp; Reviews</p>
          <h3>{reviews.length ? `${avg} ★ · ${reviews.length} ${reviews.length === 1 ? 'review' : 'reviews'}` : 'Customer reviews'}</h3>
        </div>
        <button type="button" className="sb-reviews-toggle" onClick={() => setFormOpen(v => !v)}>
          {formOpen ? 'Cancel' : 'Write a review'}
        </button>
      </div>

      {formOpen && (
        <form className="sb-review-form" onSubmit={submitReview}>
          <div className="sb-star-picker" role="radiogroup" aria-label="Rating">
            {[1, 2, 3, 4, 5].map(star => (
              <button
                key={star}
                type="button"
                aria-label={`${star} star${star === 1 ? '' : 's'}`}
                className={star <= rating ? 'is-filled' : ''}
                onClick={() => setRating(star)}
              >
                ★
              </button>
            ))}
          </div>
          <label>
            <span>Your name</span>
            <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Ananya R." required />
          </label>
          <label>
            <span>Your review</span>
            <textarea value={comment} onChange={e => setComment(e.target.value)} rows={3} placeholder="Share your experience with the fit, embroidery, or fabric..." required />
          </label>
          <button type="submit" className="cat-btn-primary">Submit review</button>
        </form>
      )}

      {reviews.length ? (
        <div className="sb-review-list">
          {reviews.map(item => (
            <article className="sb-review-item" key={item.id}>
              <div className="sb-review-meta">
                <span className="pdp-review-badge">{item.rating} ★</span>
                <strong>{item.name}</strong>
                <small>{item.date}</small>
              </div>
              <p>{item.comment}</p>
            </article>
          ))}
        </div>
      ) : (
        <p className="sb-reviews-empty">No reviews yet. Be the first to share feedback on this design.</p>
      )}
    </section>
  );
}

function ProductStickyActionBar({ product, requestUrl, isMadeToOrder, onAddToBag }) {
  return (
    <div className="product-sticky-bar">
      <span>{product.name} · {money(product.price)}</span>
      {isMadeToOrder ? (
        <Link className="solid-button" href={requestUrl}>Request this design</Link>
      ) : (
        <button type="button" className="solid-button" onClick={onAddToBag}>Add to bag</button>
      )}
      <a className="outline-button" href={storeSettings.instagramUrl} target="_blank" rel="noreferrer">Instagram</a>
    </div>
  );
}

function ProductDetail({ slug }) {
  const [products] = useCatalogDesigns();
  const product = products.find(item => item.slug === slug);
  const [size, setSize] = useState('');
  const [message, setMessage] = useState('');
  const [showSticky, setShowSticky] = useState(false);
  const [reviewStats, setReviewStats] = useState({ count: 0, avg: null });
  const [wishlist, setWishlist] = useStoredItems(WISHLIST_KEY);
  const [, setBag] = useStoredItems(BAG_KEY);
  const [options, setOptions] = useState({ color: '', back: '', sleeve: '', lining: '' });

  useEffect(() => {
    const updateSticky = () => setShowSticky(window.scrollY > 620);
    updateSticky();
    window.addEventListener('scroll', updateSticky, { passive: true });
    return () => window.removeEventListener('scroll', updateSticky);
  }, []);

  function toggleWishlist() {
    if (!product) return;
    const alreadySaved = wishlist.some(item => item.slug === product.slug);
    setWishlist(items => alreadySaved ? items.filter(item => item.slug !== product.slug) : [...items, product]);
    setMessage(alreadySaved ? 'Removed from your wishlist.' : 'Saved to your wishlist.');
  }

  function addToBag() {
    if (!product) return;
    setBag(items => {
      const existing = items.find(item => item.slug === product.slug && (item.size || '') === size);
      if (existing) {
        return items.map(item =>
          item.slug === product.slug && (item.size || '') === size
            ? { ...item, quantity: (Number(item.quantity) || 1) + 1 }
            : item
        );
      }
      return [...items, { ...product, size, quantity: 1 }];
    });
    setMessage('Added to your pickup bag.');
  }

  async function shareProduct() {
    if (!product) return;
    const url = window.location.href;
    try {
      if (navigator.share) await navigator.share({ title: product.name, url });
      else {
        await navigator.clipboard.writeText(url);
        setMessage('Design link copied.');
      }
    } catch (error) {
      if (error.name !== 'AbortError') setMessage('Could not share the link. Copy it from your browser address bar.');
    }
  }

  if (!product) {
    return <><StoreHeader /><main className="store-page"><div className="empty-state"><p className="eyebrow dark-eyebrow">Piece not found</p><h1>This piece has wandered off.</h1><Link className="outline-button" href="/collections/new-arrivals">Explore new arrivals</Link></div></main></>;
  }

  const related = products.filter(item => item.slug !== product.slug).map(item => ({
    item,
    score: Number(item.workType === product.workType) * 4 + Number(item.color === product.color) * 2 + Number(item.occasion === product.occasion)
  })).sort((a, b) => b.score - a.score).slice(0, 12).map(result => result.item);
  const categoryProducts = products.filter(item => item.category === product.category && item.slug !== product.slug).slice(0, 8);
  const requestUrl = `/contact?design=${encodeURIComponent(product.slug)}&color=${encodeURIComponent(options.color)}&back=${encodeURIComponent(options.back)}&sleeve=${encodeURIComponent(options.sleeve)}&lining=${encodeURIComponent(options.lining)}`;
  const isMadeToOrder = product.type === 'Made to order';
  const isSaved = wishlist.some(item => item.slug === product.slug);

  return (
    <>
      <StoreHeader />
      <main className="pdp-page">
        <div className="pdp-container">
          <nav className="pdp-breadcrumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span>/</span>
            <Link href="/collections/new-arrivals">Catalogue</Link>
            <span>/</span>
            <Link href={`/collections/${collectionSlugFor(product.category)}`}>{product.category}</Link>
            <span>/</span>
            <span>{product.name}</span>
          </nav>

          <div className="pdp-layout">
            {/* 1. Picture */}
            <DesignOverview
              product={product}
              isSaved={isSaved}
              onToggleWishlist={toggleWishlist}
              onShare={shareProduct}
            />

            <div className="pdp-info-col">
              {/* 2. Styles & Color */}
              <section className="pdp-box pdp-variants-box" aria-label="Styles and color">
                <div className="pdp-variant-group">
                  <span className="pdp-variant-label">
                    Color{options.color ? `: ${options.color}` : `: ${product.color}`}
                  </span>
                  <div className="pdp-pill-row">
                    {[...new Set([product.color, 'Red', 'Maroon', 'Green', 'Gold'])].map(clr => {
                      const active = (options.color || product.color) === clr;
                      return (
                        <button
                          key={clr}
                          type="button"
                          className={`pdp-pill ${active ? 'is-active' : ''}`}
                          aria-pressed={active}
                          onClick={() => setOptions(current => ({ ...current, color: clr }))}
                        >
                          {clr}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pdp-variant-group">
                  <span className="pdp-variant-label">
                    Style{options.back || options.sleeve ? ` · ${[options.back, options.sleeve].filter(Boolean).join(', ')}` : ''}
                  </span>
                  <div className="pdp-style-selects">
                    <label>
                      <span>Back design</span>
                      <select
                        value={options.back}
                        onChange={event => setOptions(current => ({ ...current, back: event.target.value }))}
                      >
                        <option value="">Classic</option>
                        <option value="Deep back">Deep back</option>
                        <option value="Keyhole">Keyhole</option>
                        <option value="Custom">Custom</option>
                      </select>
                    </label>
                    <label>
                      <span>Sleeve style</span>
                      <select
                        value={options.sleeve}
                        onChange={event => setOptions(current => ({ ...current, sleeve: event.target.value }))}
                      >
                        <option value="">Elbow length</option>
                        <option value="Short">Short</option>
                        <option value="Full length">Full length</option>
                        <option value="Custom">Custom</option>
                      </select>
                    </label>
                    <label>
                      <span>Lining</span>
                      <select
                        value={options.lining}
                        onChange={event => setOptions(current => ({ ...current, lining: event.target.value }))}
                      >
                        <option value="">With lining</option>
                        <option value="Without lining">Without lining</option>
                      </select>
                    </label>
                  </div>
                </div>

                {!isMadeToOrder && (
                  <div className="detail-sizes pdp-sizes">
                    <div>
                      <span>Select size</span>
                      <Link className="text-button" href="/size-guide">Size guide</Link>
                    </div>
                    <div>
                      {(product.age.length ? product.age : ['XS', 'S', 'M', 'L', 'XL']).map(item => (
                        <button
                          type="button"
                          className={item === size ? 'active' : ''}
                          aria-pressed={item === size}
                          key={item}
                          onClick={() => { setSize(item); setMessage(''); }}
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </section>

              {/* 3. Item Name & Price */}
              <div className="pdp-header-block">
                <p className="pdp-brand-line">Sri Bhavani Designer Boutique · {product.category}</p>
                <h1>{product.name}</h1>

                <div className="pdp-price-block">
                  <p className="pdp-price">{money(product.price)}</p>
                  <div className="pdp-rating-row">
                    <a href="#pdp-reviews" className="pdp-rating-link">
                      <span className="pdp-rating-pill">
                        {reviewStats.avg ? `${reviewStats.avg} ★` : 'New'}
                      </span>
                      <span>
                        {reviewStats.count
                          ? `${reviewStats.count} ${reviewStats.count === 1 ? 'Review' : 'Reviews'}`
                          : 'Be the first to review'}
                      </span>
                    </a>
                    <span className="pdp-type-chip">{product.type}</span>
                  </div>
                  <p className="pdp-price-note">
                    {isMadeToOrder
                      ? 'Final price and timeline confirmed by the boutique before accepting your order.'
                      : 'Inclusive of boutique finishing · In-store pickup only.'}
                  </p>
                </div>

                <div className="pdp-order-action">
                  {isMadeToOrder ? (
                    <Link className="pdp-cta-primary" href={requestUrl}>
                      Request this design
                    </Link>
                  ) : (
                    <button type="button" className="pdp-cta-primary" onClick={addToBag}>
                      Add to bag
                    </button>
                  )}
                </div>

                {message && <p className="pdp-inline-toast" role="status">{message}</p>}
              </div>

              {/* 4. Product Details */}
              <section className="pdp-box">
                <h2 className="pdp-box-title">Product Details</h2>
                <ul className="pdp-highlights">
                  <li><strong>Work:</strong> {product.workType} craftsmanship</li>
                  <li><strong>Fabric:</strong> {product.fabric}</li>
                  <li><strong>Shade:</strong> {product.color} (custom colour matching available)</li>
                  <li><strong>Occasion:</strong> {product.occasion}</li>
                  <li><strong>Pickup &amp; Fitting:</strong> {pickupLocationLabel} · In-person measurements at store</li>
                </ul>

                <dl className="pdp-spec-table pdp-spec-spaced">
                  <div><dt>Category</dt><dd>{product.category}</dd></div>
                  <div><dt>Work Type</dt><dd>{product.workType}</dd></div>
                  <div><dt>Fabric</dt><dd>{product.fabric}</dd></div>
                  <div><dt>Color</dt><dd>{product.color}</dd></div>
                  <div><dt>Occasion</dt><dd>{product.occasion}</dd></div>
                  <div><dt>Order Type</dt><dd>{product.type}</dd></div>
                  <div><dt>Store</dt><dd>{pickupAddressText}</dd></div>
                </dl>

                <div className="detail-accordions pdp-inline-accordions">
                  <details><summary>Fabric &amp; care instructions</summary><p>{product.fabric}. Dry clean recommended for embroidered silk pieces; exact care notes are provided with the finished garment.</p></details>
                  <details><summary>How custom orders work</summary><p>Send a design request with your preferred options. Our boutique confirms pricing and delivery date, then takes your measurements in person.</p></details>
                  <details><summary>Alterations &amp; fittings</summary><p>Ask our team about alteration availability on Instagram before visiting the store.</p></details>
                </div>
              </section>

              {/* 5. Reviews */}
              <ProductReviews slug={product.slug} productName={product.name} onStatsChange={setReviewStats} />
            </div>
          </div>

          {/* 6. Similar Products */}
          <div className="pdp-related-wrap">
            <RelatedProducts title="Similar products" items={related} />
            <RelatedProducts title={`More from ${product.category}`} items={categoryProducts} />
          </div>
        </div>
      </main>
      {showSticky && (
        <ProductStickyActionBar
          product={product}
          requestUrl={requestUrl}
          isMadeToOrder={isMadeToOrder}
          onAddToBag={addToBag}
        />
      )}
    </>
  );
}

function OptionSelectors({ product, options, setOptions }) {
  const optionSets = [
    ['color', 'Color preference', [...new Set([product.color, 'Red', 'Maroon', 'Green', 'Gold'])]],
    ['back', 'Back design', ['Classic', 'Deep back', 'Keyhole', 'Custom']],
    ['sleeve', 'Sleeve style', ['Short', 'Elbow length', 'Full length', 'Custom']],
    ['lining', 'Lining', ['With lining', 'Without lining']]
  ];
  return <div className="product-option-selectors">{optionSets.map(([key, label, values]) => <label key={key}><span>{label}</span><select value={options[key]} onChange={event => setOptions(current => ({ ...current, [key]: event.target.value }))}><option value="">Select preference</option>{values.map(value => <option key={value} value={value}>{value}</option>)}</select></label>)}</div>;
}

function RelatedProducts({ title, items }) {
  return <section className="related-products"><div className="listing-heading"><div><p className="eyebrow dark-eyebrow">Explore more</p><h2>{title}</h2></div></div><div className="cat-grid">{items.map(item => <ProductCard key={`${title}-${item.slug}`} product={item}/>)}</div></section>;
}

function WishlistPage() {
  const [saved, setSaved] = useStoredItems(WISHLIST_KEY);
  function remove(product) { setSaved(items => items.filter(item => item.slug !== product.slug)); }
  return <><StoreHeader /><main className="store-page"><p className="eyebrow dark-eyebrow">Your edit</p><h1>Wishlist</h1><p>{saved.length} pieces</p>{saved.length ? <div className="cat-grid">{saved.map(item => <div className="wishlist-item" key={item.slug}><ProductCard product={item} /><Link className="text-button detail-link" href={`/contact?design=${encodeURIComponent(item.slug)}`}>Request this design →</Link><button className="wishlist-remove" type="button" aria-label={`Remove ${item.name} from wishlist`} onClick={() => remove(item)}>×</button></div>)}</div> : <div className="empty-state"><h2>Your wishlist is empty.</h2><p>Save the pieces you love as you explore the collection.</p><p>Sign in to keep your edit across devices.</p><Link className="outline-button" href="/collections/new-arrivals">Discover the collection</Link><Link className="text-button detail-link" href="/login">Sign in</Link></div>}</main></>;
}

function CartPage() {
  const [products] = useCatalogDesigns();
  const [items, setItems] = useStoredItems(BAG_KEY);
  const [wishlist, setWishlist] = useStoredItems(WISHLIST_KEY);
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  return <><StoreHeader /><main className="store-page"><p className="eyebrow dark-eyebrow">Your pickup order</p><h1>Your bag</h1>{!items.length ? <div className="empty-state"><h2>Your bag is empty.</h2><Link className="outline-button" href="/collections/new-arrivals">Explore designs</Link></div> : <div className="cart-layout"><div>{items.map((item, index) => <div className="cart-row" key={`${item.slug}-${item.size}-${index}`}><div className="cart-item-copy"><p className="eyebrow dark-eyebrow">{item.category}</p><h2>{item.name}</h2><p>Colour {item.color || 'Custom'} · Size {item.size}</p><div className="quantity-control"><span>Quantity</span><button type="button" aria-label={`Decrease ${item.name} quantity`} onClick={() => setItems(current => current.map((entry,i) => i===index ? {...entry,quantity:Math.max(1,entry.quantity-1)} : entry))}>−</button><span>{item.quantity}</span><button type="button" aria-label={`Increase ${item.name} quantity`} onClick={() => setItems(current => current.map((entry,i) => i===index ? {...entry,quantity:entry.quantity+1} : entry))}>+</button></div><p>{money(item.price)}</p><button className="text-button cart-action" type="button" onClick={() => setItems(current => current.filter((_,i) => i !== index))}>Remove</button><button className="text-button cart-action" type="button" onClick={() => {setWishlist(current => current.some(saved => saved.slug===item.slug) ? current : [...current, products.find(product => product.slug===item.slug) || item]);setItems(current => current.filter((_,i) => i !== index));}}>Move to wishlist</button></div></div>)}</div><aside className="cart-summary"><h2>Order collection</h2><p>Order total <span>{total ? money(total) : 'Price confirmed in store'}</span></p><p>Collection <span>Ram Nagar boutique</span></p><p>Payment <span>At pickup</span></p><Link className="solid-button" href="/checkout">Continue to pickup</Link><div className="cart-reassurance"><p>◇ Collect from Sri Bhavani, Ram Nagar</p><p>◇ Boutique confirms price and pickup time</p><p>◇ Made to order with care</p></div></aside></div>}</main></>;
}

function SimpleFormPage({ title, intro, fields }) {
  const [sent, setSent] = useState(false);
  return <><StoreHeader /><main className="store-page narrow-page"><p className="eyebrow dark-eyebrow">Sri Bhavani Designer Boutique</p><h1>{title}</h1><p>{intro}</p>{sent ? <div className="success-panel"><h2>Your request is received.</h2><p>We'll be in touch shortly.</p></div> : <form className="editorial-form" onSubmit={event => { event.preventDefault(); setSent(true); }}>{fields.map(field => <label key={field}><span>{field}</span>{field === 'Message' || field === 'Notes' ? <textarea required={field === 'Message'} /> : <input required={['Name', 'Email', 'Phone'].includes(field)} type={field === 'Email' ? 'email' : 'text'} />}</label>)}<button className="solid-button" type="submit">Send request</button></form>}</main></>;
}

function CheckoutPage() {
  const router = useRouter();
  const [items] = useStoredItems(BAG_KEY);
  const [step, setStep] = useState(1);
  const [details, setDetails] = useState({});
  const stepNames = ['Your details', 'Store pickup', 'Review order'];

  function continueStep(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    setDetails(current => ({ ...current, ...values }));
    setStep(current => Math.min(3, current + 1));
  }

  function placeOrder() {
    const order = { number: `SB-${Math.floor(2042 + Math.random() * 7000)}`, items, details, pickup: 'Sri Bhavani Designer Boutique, Ram Nagar, Hyderabad' };
    try {
      localStorage.setItem('boutique-last-order', JSON.stringify(order));
      localStorage.setItem(BAG_KEY, '[]');
      window.dispatchEvent(new CustomEvent('boutique-storage', { detail: { key: BAG_KEY, items: [] } }));
    } catch {
      // The confirmation page can still be viewed when storage is disabled.
    }
    router.push('/order-confirmation');
  }

  return <main className="checkout-page">
    <header className="checkout-header"><Link className="store-logo" href="/"><span>Sri Bhavani</span><small>Designer Boutique</small></Link><Link href="/cart">← Back to bag</Link></header>
    <div className="checkout-layout"><section>
      <p className="eyebrow dark-eyebrow">Order for in-store collection</p><h1>Collect from our boutique.</h1>
      <ol className="checkout-progress">{stepNames.map((name, index) => <li className={step >= index + 1 ? 'active' : ''} key={name}><span>{index + 1}</span>{name}</li>)}</ol>
      {items.length === 0 ? <div className="empty-state"><h2>Your bag is empty.</h2><Link className="outline-button" href="/collections/new-arrivals">Explore the collection</Link></div> : <>
        {step === 1 && <form className="editorial-form checkout-fields" onSubmit={continueStep}><h2>1. Your details</h2><label><span>Full name</span><input name="name" autoComplete="name" required /></label><label><span>Phone number</span><input name="phone" type="tel" autoComplete="tel" required /></label><label><span>Email address</span><input name="email" type="email" autoComplete="email" required /></label><button className="solid-button" type="submit">Continue to pickup</button></form>}
        {step === 2 && <form className="editorial-form checkout-fields" onSubmit={continueStep}><h2>2. Collect in store</h2><div className="pickup-location"><strong>{storeSettings.name}</strong><span>{pickupLocationLabel}</span><span>{pickupAddressText}</span>{directionsUrl&&<a href={directionsUrl} target="_blank" rel="noreferrer">View pickup location →</a>}</div><label><span>Preferred pickup day (optional)</span><input type="date" name="pickupDay"/></label><label><span>Order notes (optional)</span><textarea name="notes" placeholder="Size, colour preference or anything else we should know" /></label><div className="checkout-buttons"><button className="outline-button" type="button" onClick={() => setStep(1)}>Back</button><button className="solid-button" type="submit">Review order</button></div></form>}
        {step === 3 && <section className="checkout-fields"><h2>3. Review your order</h2><p>{details.name} · {details.email} · {details.phone}</p><p>Pickup · Sri Bhavani Designer Boutique, Ram Nagar</p>{details.notes && <p>Notes · {details.notes}</p>}<ul className="pickup-order-list">{items.map((item, index) => <li key={`${item.slug}-${index}`}>{item.name} × {item.quantity}<span>{money(item.price)}</span></li>)}</ul><p className="checkout-note">The boutique will confirm your order price and let you know when it is ready for collection. Payment is made at the store.</p><div className="checkout-buttons"><button className="outline-button" type="button" onClick={() => setStep(2)}>Back</button><button className="solid-button" type="button" onClick={placeOrder}>Place pickup order</button></div></section>}
      </>}
    </section><aside className="checkout-summary"><h2>Your order</h2>{items.map((item, index) => <p key={`${item.slug}-${index}`}>{item.name} × {item.quantity}<span>{money(item.price)}</span></p>)}<hr/><p>Collection<span>In store</span></p><p>Payment<span>At pickup</span></p><a className="text-button detail-link" href={storeSettings.instagramUrl} target="_blank" rel="noreferrer">Questions? Message on Instagram</a></aside></div>
  </main>;
}

function AtelierPage() {
  return (
    <>
      <StoreHeader />
      <main className="editorial-page">
        <section className="editorial-page-hero">
          <img
            src="/brand/bridal-vision.webp"
            width={2560}
            height={1100}
            alt="Low-key editorial portrait of a bride in a deep red and gold embroidered silk blouse and maroon dupatta"
          />
          <div>
            <p className="eyebrow">Sri Bhavani · Ram Nagar, Hyderabad</p>
            <h1>Craft rooted in<br />celebration.</h1>
          </div>
        </section>
        <section className="editorial-story container">
          <img
            src="/brand/tailored-studio.webp"
            width={1600}
            height={2000}
            loading="lazy"
            alt="Designer marking deep green silk with tailor's chalk at a studio cutting table"
          />
          <div>
            <p className="eyebrow dark-eyebrow">Our craft</p>
            <h2>Made for your moment.</h2>
            <p>From custom bridal blouses, Maggam and Zardosi hand embroidery to designer dresses and kids&apos; pattu lehengas, Sri Bhavani brings traditional Indian occasion wear together with tailored fit.</p>
          </div>
        </section>
        <section className="editorial-story reverse container">
          <img
            src="/brand/craft-embroidery.webp"
            width={1200}
            height={800}
            loading="lazy"
            alt="Artisan hands working gold zari embroidery on emerald-green silk on a wooden adda frame"
          />
          <div>
            <p className="eyebrow dark-eyebrow">Made to order</p>
            <h2>Designed around you.</h2>
            <p>Share your saree palette, sleeve and back preferences, and occasion dates. Our boutique confirms the final pricing and invites you to our Ram Nagar store for measurements and collection.</p>
            <Link className="outline-button" href="/stores">Pickup information</Link>
          </div>
        </section>
        <section className="atelier-values">
          <p className="eyebrow">Visit us in Hyderabad</p>
          <h2>Choose your design.<br />Collect in store.</h2>
          <Link className="button button-light" href="/stores">Find pickup details</Link>
        </section>
      </main>
    </>
  );
}

const journalEntries = {
  'maggam-and-zardosi-craft': {
    eyebrow: 'Craft',
    title: 'Inside Maggam & Zardosi embroidery',
    deck: 'How traditional adda frame work, gold zari, and hand-set beads shape our bridal blouses.',
    image: '/brand/craft-embroidery.webp',
    alt: 'Artisan hands working gold zari embroidery on emerald-green silk on a wooden adda frame',
    paragraphs: [
      'Every bridal Maggam blouse begins on a tensioned wooden adda frame, where silk is stretched taut so every bead, kasab thread, and floral motif sits cleanly.',
      'Our artisans combine fine aari chain stitches with raised zardosi and pearl detailing, matching the weave and border motif of your bridal saree.',
      'Because embroidery density and neckline proportions vary by saree, each order is custom planned with our boutique team before work begins.'
    ],
    quote: 'Each stitch is placed to carry the weight and grace of your bridal silk.'
  },
  'custom-bridal-blouse-guide': {
    eyebrow: 'Style notes',
    title: 'Planning your custom bridal blouse',
    deck: 'From sleeve length and back cut to lining choices, what to prepare before your visit.',
    image: '/brand/craft-design.webp',
    alt: 'Blouse design sketches, jewel-toned silk swatches, and tailor chalk on a dark walnut table',
    paragraphs: [
      'Bring your bridal saree or lehenga swatch when discussing your design—matching undertone, border width, and zari warmth makes all the difference.',
      'Consider where you want the visual focus: a classic boat neck with statement elbow sleeves, a deep back with silk tassels, or subtle neckline borders for lighter festivities.',
      'All custom measurements are taken in person at our Ram Nagar boutique so the finished fit feels effortless on your wedding day.'
    ],
    quote: 'Great tailoring disappears on the body, leaving only confidence and comfort.'
  },
  'caring-for-silk-and-embroidery': {
    eyebrow: 'Care & finish',
    title: 'Caring for silk & hand-embroidered wear',
    deck: 'Simple storage and finishing habits that preserve pattu silk and zari work for years.',
    image: '/brand/craft-finish.webp',
    alt: 'Hands folding a mustard and maroon silk blouse into soft tissue paper tied with gold thread',
    paragraphs: [
      'Store hand-embroidered blouses and kids pattu lehengas folded flat in breathable cotton muslin or acid-free tissue paper away from direct sunlight.',
      'Avoid hanging heavy Maggam or zardosi garments on thin wire hangers, which can stretch silk shoulders over time.',
      'Always opt for specialist dry cleaning and never spray perfume directly onto metallic zari threads or pearls.'
    ],
    quote: 'Thoughtful care keeps heirloom embroidery luminous across generations.'
  }
};

function JournalArticle({ slug }) {
  const [products] = useCatalogDesigns();
  const entry = journalEntries[slug] || journalEntries['maggam-and-zardosi-craft'];
  return (
    <>
      <StoreHeader />
      <main className="article-page">
        <p className="breadcrumbs"><Link href="/">Home</Link> / <Link href="/journal">Journal</Link> / {entry.title}</p>
        <article>
          <p className="eyebrow dark-eyebrow">Notes from Sri Bhavani · {entry.eyebrow}</p>
          <h1>{entry.title}</h1>
          <p className="article-deck">{entry.deck}</p>
          <img src={entry.image} width={1200} height={800} alt={entry.alt} />
          <div className="article-copy">
            <p>{entry.paragraphs[0]}</p>
            <p>{entry.paragraphs[1]}</p>
            <blockquote>“{entry.quote}”</blockquote>
            <p>{entry.paragraphs[2]}</p>
          </div>
          <section className="article-shop">
            <p className="eyebrow dark-eyebrow">Explore designs</p>
            <h2>Pieces from our boutique</h2>
            <div>
              {products.slice(0, 3).map(item => (
                <Link className="article-product" href={`/products/${item.slug}`} key={item.slug}>
                  <span>{item.name}</span>
                  <small>{money(item.price)}</small>
                </Link>
              ))}
            </div>
          </section>
          <Link className="text-button detail-link" href="/journal">← Back to the journal</Link>
        </article>
      </main>
    </>
  );
}

function LookbookPage() {
  const [products] = useCatalogDesigns();
  return <><StoreHeader/><main className="lookbook-page"><div className="lookbook-heading"><p className="eyebrow dark-eyebrow">Sri Bhavani · Design catalogue</p><h1>Made for your moment.</h1><p>Explore custom designs, traditional craft and in-store collection.</p></div><div className="lookbook-text-grid">{products.map(item=><Link className="lookbook-text-card" href={`/products/${item.slug}`} key={item.slug}><DesignPhoto product={item} /><span>{item.category}</span><strong>{item.name}</strong><small>{money(item.price)}</small></Link>)}</div></main></>;
}

function StoresPage() {
  return <><StoreHeader/><main className="store-page"><p className="eyebrow dark-eyebrow">Collect your order</p><h1>Pickup information</h1><p className="stores-intro">Place your order online and collect it from our boutique. The team will contact you when your order is ready.</p><div className="stores-layout"><div className="store-locations"><article><p className="eyebrow dark-eyebrow">{storeSettings.address.city} · {storeSettings.address.region}</p><h2>{storeSettings.name}</h2><p>{pickupAddressText}</p><p>{phoneLabel}</p>{storeSettings.openingHours.confirmed&&<p>{storeSettings.openingHours.display}</p>}<div>{directionsUrl&&<a className="text-button detail-link" href={directionsUrl} target="_blank" rel="noreferrer">Get directions →</a>}{phoneHref&&<a className="text-button detail-link" href={phoneHref}>Call the boutique →</a>}<a className="text-button detail-link" href={storeSettings.instagramUrl} target="_blank" rel="noreferrer">Message us on Instagram →</a></div></article></div><div className="store-map" role="note" aria-label="Pickup details to be confirmed"><span>{pickupLocationLabel}</span><i/></div></div></main></>;
}

function SizeGuide() {
  return <><StoreHeader/><main className="store-page narrow-page"><p className="eyebrow dark-eyebrow">Made for you</p><h1>Size &amp; measurements</h1><p>For custom designs, measurements are taken in person at our boutique. Message us before your visit if you need help choosing a design.</p><section className="measurement-guide"><h2>In-person measurements</h2><p>Bring a well-fitting blouse or share your preferred fit and design details with our team at the store.</p><a className="text-button detail-link" href={storeSettings.instagramUrl} target="_blank" rel="noreferrer">Message us on Instagram →</a></section></main></>;
}

function FaqPage() {
  const [query, setQuery] = useState('');
  const questions = [
    ['When can I collect my order?', 'The boutique will confirm your collection date and call you when your order is ready.'],
    ['How should I care for my piece?', 'Follow the care label. We recommend specialist dry cleaning for tailored and delicate pieces.'],
    ['Where do I collect my order?', 'Collect online orders from Sri Bhavani Designer Boutique in Ram Nagar, Hyderabad. We will call when your order is ready.'],
    ['When do I pay?', 'The boutique confirms your order price. Payment is made at the store when you collect your order.'],
    ['How can I return an order?', 'Contact the boutique directly to discuss an order return or exchange.']
  ];
  const matches = questions.filter(([question, answer]) => `${question} ${answer}`.toLowerCase().includes(query.toLowerCase()));
  return <><StoreHeader/><main className="store-page narrow-page"><p className="eyebrow dark-eyebrow">Client care</p><h1>Frequently asked questions</h1><label className="faq-search"><span className="sr-only">Search frequently asked questions</span><input value={query} onChange={event=>setQuery(event.target.value)} placeholder="Search for an answer"/></label><div className="detail-accordions">{matches.map(([question,answer])=><details key={question}><summary>{question}</summary><p>{answer}</p></details>)}</div>{!matches.length&&<p>No answers match that search.</p>}<Link className="text-button detail-link" href="/contact">Still need help? Contact client care →</Link></main></>;
}

function ContactPage() {
  const [products] = useCatalogDesigns();
  const [submittedDraft, setSubmittedDraft] = useState('');
  const [copied, setCopied] = useState(false);
  const [prefill, setPrefill] = useState(null);
  const [subject, setSubject] = useState('');
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedSubject = params.get('subject');
    const design = products.find(product => product.slug === params.get('design'));
    if (design) {
      setPrefill({
        design,
        color: params.get('color') || '',
        back: params.get('back') || '',
        sleeve: params.get('sleeve') || '',
        lining: params.get('lining') || ''
      });
      setSubject('Custom design request');
    } else if (['Custom design request', 'Bridal blouse'].includes(requestedSubject)) setSubject(requestedSubject);
  }, []);
  const messageDraft = prefill
    ? `Design request: ${prefill.design.name} (${prefill.design.slug})\nColor: ${prefill.color || 'Not selected'}\nBack: ${prefill.back || 'Not selected'}\nSleeve: ${prefill.sleeve || 'Not selected'}\nLining: ${prefill.lining || 'Not selected'}`
    : '';
  function handlePrepare(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const lines = [
      `Hello ${storeSettings.name},`,
      `Name: ${form.get('name') || ''}`,
      form.get('phone') ? `Phone: ${form.get('phone')}` : '',
      form.get('email') ? `Email: ${form.get('email')}` : '',
      `Subject: ${form.get('subject') || ''}`,
      '',
      String(form.get('message') || '')
    ].filter(Boolean);
    setSubmittedDraft(lines.join('\n'));
    setCopied(false);
  }
  async function copyDraft() {
    try {
      await navigator.clipboard.writeText(submittedDraft);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  }
  const waHref = submittedDraft ? whatsappPrefillUrl(submittedDraft) : null;
  return <><StoreHeader/><main className="store-page contact-layout"><section><p className="eyebrow dark-eyebrow">{storeSettings.name}</p><h1>We are here to help.</h1><p>Speak with our team about custom blouses, bridal wear, Maggam and Zardosi work, alterations, sizing or an existing pickup order.</p><div className="contact-details"><p><strong>Phone / WhatsApp</strong>{phoneHref?<a href={phoneHref}>{phoneLabel}</a>:<span>{phoneLabel}</span>}</p><p><strong>Instagram</strong><a href={storeSettings.instagramUrl} target="_blank" rel="noreferrer">{storeSettings.instagramHandle}</a></p><p><strong>Pickup location</strong>{pickupAddressText}</p>{storeSettings.openingHours.confirmed&&<p><strong>Opening hours</strong>{storeSettings.openingHours.display}</p>}</div></section><section id="custom-request"><h2>{prefill ? 'Request this design' : 'Send us a note'}</h2>{prefill&&<p className="design-request-summary">Selected design: <strong>{prefill.design.name}</strong>. Measurements are taken at our store, and the boutique confirms price and timing before accepting custom work.</p>}{submittedDraft?<div className="success-panel" role="status"><h2>Your message draft is ready.</h2><p>Copy your request below and send it directly to our boutique on Instagram{waHref ? ' or WhatsApp' : ''}.</p><pre className="contact-draft-preview">{submittedDraft}</pre><div className="contact-draft-actions"><button className="solid-button" type="button" onClick={copyDraft}>{copied ? 'Message copied' : 'Copy message'}</button><a className="outline-button" href={storeSettings.instagramUrl} target="_blank" rel="noreferrer">Open Instagram</a>{waHref && <a className="outline-button" href={waHref} target="_blank" rel="noreferrer">Send on WhatsApp</a>}</div><button className="text-button detail-link" type="button" onClick={() => setSubmittedDraft('')}>Edit message</button></div>:<form className="editorial-form" onSubmit={handlePrepare}>{[['Name','text'],['Email','email'],['Phone','tel']].map(([label,type])=><label key={label}><span>{label}</span><input name={label.toLowerCase()} type={type} required={label!=='Email'}/></label>)}{prefill&&<input type="hidden" name="design" value={prefill.design.slug}/>}<label><span>Subject</span><select name="subject" required value={subject} onChange={event=>setSubject(event.target.value)}><option value="">Choose a subject</option><option>Custom design request</option><option>Bridal blouse</option><option>Maggam / Zardosi embroidery</option><option>Computer embroidery</option><option>Order pickup</option><option>Kids pattu lehenga</option></select></label><label><span>Message</span><textarea name="message" defaultValue={messageDraft} required/></label><button className="solid-button" type="submit">Prepare message</button></form>}</section></main></>;
}

function MaintenancePage() {
  const [submitted, setSubmitted] = useState(false);
  return <main className="maintenance-page"><Link className="store-logo" href="/">Sri Bhavani<br/><small>Designer Boutique</small></Link><p className="eyebrow dark-eyebrow">A little pause</p><h1>We are making something thoughtful.</h1><p>Our boutique is preparing the next collection. Leave your email and we will let you know when it is ready.</p>{submitted?<p className="form-success" role="status">Thank you. We'll be in touch.</p>:<form className="maintenance-form" onSubmit={event=>{event.preventDefault();setSubmitted(true)}}><label><span className="sr-only">Email address</span><input type="email" name="email" placeholder="Email address" required/></label><button type="submit">Keep me informed →</button></form>}</main>;
}

function OrderConfirmation() {
  const [order, setOrder] = useState(null);
  useEffect(() => {
    try {
      setOrder(JSON.parse(localStorage.getItem('boutique-last-order') || 'null'));
    } catch {
      setOrder(null);
    }
  }, []);
  return <><StoreHeader/><main className="store-page confirmation-page"><p className="eyebrow dark-eyebrow">Pickup order received</p><h1>Thank you{order?.details?.name ? `, ${order.details.name}` : ''}.</h1><p className="confirmation-number">{order?.number ? `Order ${order.number}` : 'Your order details are unavailable'}</p><p>We will contact you when your order is ready to collect.</p><div className="confirmation-details"><h2>Your selected pieces</h2>{order?.items?.length ? order.items.map((item,index)=><p key={`${item.slug}-${index}`}>{item.name} · Size {item.size} · Qty {item.quantity} <span>{money(item.price)}</span></p>) : <p>Your order details will appear here after you place a pickup order.</p>}<h2>Pickup location</h2><p>{storeSettings.name}<br/>{pickupLocationLabel}<br/>{pickupAddressText}</p><p>The boutique will confirm your final price and ready-for-collection date. Payment is made at the store.</p><p>Bring your order number or phone number when collecting.</p></div><Link className="outline-button" href="/collections/new-arrivals">Continue shopping</Link></main></>;
}

function GenericContent({ path }) {
  const [products] = useCatalogDesigns();
  const title = titleCase(path.split('/').pop() || 'Page');
  if (path === 'search') return <ProductListing />;
  if (path === 'contact') return <ContactPage />;
  if (path === 'atelier') return <AtelierPage />;
  if (path === 'lookbook') return <LookbookPage />;
  if (path === 'stores') return <StoresPage />;
  if (path === 'size-guide') return <SizeGuide />;
  if (path === 'faq') return <FaqPage />;
  if (path === 'maintenance') return <MaintenancePage />;
  if (path.startsWith('journal/')) return <JournalArticle slug={path.split('/')[1]}/>;
  if (path === 'checkout') return <CheckoutPage />;
  if (path === 'order-confirmation') return <OrderConfirmation />;
  if (path === 'account' || path.startsWith('account/')) return <><StoreHeader /><main className="store-page"><p className="eyebrow dark-eyebrow">Client account</p><h1>{title}</h1><div className="account-layout"><nav>{['Overview', 'Orders', 'Wishlist', 'Addresses', 'Details', 'Sign out'].map(item => <Link key={item} href={`/account/${item.toLowerCase().replace(/ /g, '-')}`}>{item}</Link>)}</nav><div className="account-content"><h2>{title === 'Account' ? 'Welcome to your account.' : title}</h2><p>Your orders and saved designs will appear here.</p><Link href="/login">Sign in to your account</Link></div></div></main></>;
  const isJournal = path.startsWith('journal');
  const isPolicy = path.startsWith('policies') || ['returns', 'size-guide', 'care', 'faq', 'privacy', 'terms'].includes(path);
  const heading = isPolicy ? title.replace('Size Guide', 'Size guide').replace('Faq', 'FAQ') : isJournal ? 'Journal' : title;
  return <><StoreHeader /><main className="store-page"><p className="breadcrumbs"><Link href="/">Home</Link> / {heading}</p><p className="eyebrow dark-eyebrow">{isJournal ? 'Sri Bhavani journal' : 'Sri Bhavani Designer Boutique'}</p><h1>{heading}</h1>{isPolicy ? <div className="policy-copy"><p>For help with an order, size or product care, contact Sri Bhavani Designer Boutique directly.</p><h2>In-store collection</h2><p>Online orders are collected from our Ram Nagar boutique. The boutique will contact you when your order is ready; final pricing and payment are handled at the store.</p><h2>Need help?</h2><p><a href={storeSettings.instagramUrl} target="_blank" rel="noreferrer">Message the boutique on Instagram.</a></p></div> : isJournal ? <div className="journal-grid">{Object.entries(journalEntries).map(([slug, entry]) => <Link href={`/journal/${slug}`} key={slug}><img src={entry.image} width={1200} height={800} loading="lazy" alt={entry.alt} /><p className="eyebrow dark-eyebrow">{entry.eyebrow}</p><h2>{entry.title}</h2><span>Read more →</span></Link>)}</div> : <div className="store-info"><p>Browse bridal blouses, Maggam work, designer dresses and kids pattu lehengas from Sri Bhavani Designer Boutique.</p><p>Ram Nagar, Hyderabad</p><Link className="outline-button" href="/stores">Pickup information</Link></div>}</main></>;
}

function StoreFooter() {
  const groups = [
    ['Collections', [['Bridal blouses', '/collections/bridal-blouses'], ['Kids pattu lehenga', '/collections/kids-pattu-lehengas'], ['Designer dresses', '/collections/designer-dresses'], ['Wishlist', '/wishlist']]],
    ['Client care', [['Pickup information', '/stores'], ['Returns', '/returns'], ['Size guide', '/size-guide'], ['Care guide', '/care'], ['FAQ', '/faq']]],
    ['About', [['Atelier', '/atelier'], ['Journal', '/journal'], ['Stores', '/stores'], ['Contact', '/contact']]],
    ['Follow', [[`Instagram · ${storeSettings.instagramHandle}`, storeSettings.instagramUrl], ...(whatsappPrefillUrl('Hello Sri Bhavani Designer Boutique, I have a question about a custom design.') ? [['WhatsApp', whatsappPrefillUrl('Hello Sri Bhavani Designer Boutique, I have a question about a custom design.')]] : [])]]
  ];
  return <footer className="footer"><div className="container"><div className="footer-wordmark">Sri Bhavani</div><div className="footer-grid">{groups.map(([heading,links])=><div key={heading}><h3>{heading}</h3>{links.map(([label,href])=>href.startsWith('http')?<a href={href} target="_blank" rel="noreferrer" key={label}>{label}</a>:<Link href={href} key={label}>{label}</Link>)}</div>)}</div><div className="footer-contact"><span>{pickupAddressText}</span><span>{storeSettings.openingHours.confirmed ? storeSettings.openingHours.display : 'Opening hours to be confirmed'}</span><span>{phoneLabel}</span></div><div className="footer-bottom"><span>Hyderabad | INR</span><span>© 2026 Sri Bhavani Designer Boutique</span><span><Link href="/privacy">Privacy</Link><Link href="/terms">Terms</Link></span></div></div></footer>;
}

export default function StorefrontPages({ path }) {
  let content;
  if (path.startsWith('products/')) content = <ProductDetail slug={path.split('/')[1]} />;
  else if (path.startsWith('collections/')) content = <ProductListing category={collectionRoutes[path.split('/')[1]] || 'New Arrivals'} />;
  else if (path === 'wishlist') content = <WishlistPage />;
  else if (path === 'cart') content = <CartPage />;
  else content = <GenericContent path={path} />;
  return <>{content}<CookieNotice/>{path !== 'checkout' && <StoreFooter />}</>;
}
