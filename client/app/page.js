'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import useStoredItems, { BAG_KEY, WISHLIST_KEY, useCatalogDesigns } from './components/useStoredItems';
import CookieNotice from './components/CookieNotice';
import { storeSettings, whatsappUrl } from './storeSettings';
import { searchProducts, suggestCorrection } from './catalogData';

const products = [
  ['Bridal Maggam Blouse','Price on request','Bridal Maggam blouse with detailed hand embroidery'],
  ['Designer Bridal Blouse','Price on request','Elegant designer bridal blouse'],
  ['Kids Pattu Lehenga','Price on request','Traditional pattu lehenga for girls'],
  ['Custom Designer Dress','Price on request','Custom designer dress']
];
const productSlugs = ['bridal-maggam-blouse', 'designer-bridal-blouse', 'kids-pattu-lehenga', 'custom-designer-dress'];
const collectionLinks = [
  ['Bridal', '/collections/bridal-blouses'],
  ['Blouses', '/collections/everyday-blouses'],
  ['Kids', '/collections/kids-pattu-lehengas'],
  ['Dresses', '/collections/designer-dresses'],
  ['Embroidery', '/collections/maggam-hand-embroidery']
];
const productRecord = product => {
  const index = products.indexOf(product);
  return {
    slug: productSlugs[index],
    name: product[0],
    price: Number(product[1].replace(/[^\d]/g, '')),
    category: ['Bridal Blouses', 'Bridal Blouses', 'Kids Collection', 'Designer Dresses'][index],
    color: 'Custom',
    sizes: ['Made to measure']
  };
};
const storefrontProduct = item => products.find(product => productSlugs[products.indexOf(product)] === item.slug);
const money = amount => Number(amount) === 0 ? 'Price confirmed in store' : `Rs. ${Number(amount).toLocaleString('en-IN')}`;
function Icon({name}) {
  if (name === 'search') return <svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.3"/><path d="m15.5 15.5 4.2 4.2"/></svg>;
  if (name === 'heart') return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20.8 4.9a5.4 5.4 0 0 0-7.7 0L12 6l-1.1-1.1a5.4 5.4 0 0 0-7.7 7.7l1.1 1.1L12 21l7.7-7.3 1.1-1.1a5.4 5.4 0 0 0 0-7.7Z"/></svg>;
  return <svg aria-hidden="true" viewBox="0 0 24 24"><path d="M5 8h14l-1 13H6L5 8Z"/><path d="M9 9V6a3 3 0 0 1 6 0v3"/></svg>;
}

export default function Home() {
  const [scrolled,setScrolled] = useState(false);
  const [menuOpen,setMenuOpen] = useState(false);
  const [megaOpen,setMegaOpen] = useState(false);
  const [mobileCollectionsOpen,setMobileCollectionsOpen] = useState(false);
  const [wishlist,setWishlist] = useStoredItems(WISHLIST_KEY);
  const [formMessage,setFormMessage] = useState('');
  const [searchOpen,setSearchOpen] = useState(false);
  const [searchTerm,setSearchTerm] = useState('');
  const [accountOpen,setAccountOpen] = useState(false);
  const [bagOpen,setBagOpen] = useState(false);
  const [info,setInfo] = useState(null);
  const [accountMessage,setAccountMessage] = useState('');
  const [selectedProduct,setSelectedProduct] = useState(null);
  const [selectedSize,setSelectedSize] = useState('');
  const [purchaseMessage,setPurchaseMessage] = useState('');
  const [quantity,setQuantity] = useState(1);
  const [catalog,setCatalog] = useState(null);
  const [bagItems,setBagItems] = useStoredItems(BAG_KEY);
  const [catalogDesigns] = useCatalogDesigns();
  const bagCount = bagItems.reduce((count,item)=>count+(Number(item.quantity)||1),0);
  const taglineParts = storeSettings.tagline.split(' for ');

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 80);
    onScroll();
    window.addEventListener('scroll',onScroll,{passive:true});

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const revealElements = document.querySelectorAll('.reveal');

    if (prefersReducedMotion || !('IntersectionObserver' in window)) {
      revealElements.forEach(element => element.classList.add('visible'));
    } else {
      const observer = new IntersectionObserver(entries => entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      }),{threshold:.12,rootMargin:'0px 0px -5% 0px'});
      revealElements.forEach(element => observer.observe(element));

      return () => {
        window.removeEventListener('scroll',onScroll);
        observer.disconnect();
      };
    }

    return () => window.removeEventListener('scroll',onScroll);
  },[]);

  useEffect(() => {
    const modalOpen = menuOpen || searchOpen || accountOpen || bagOpen || selectedProduct || catalog || Boolean(info);
    document.body.style.overflow = modalOpen ? 'hidden' : '';
    const closeOnEscape = event => { if (event.key === 'Escape') { setMenuOpen(false); setMegaOpen(false); setMobileCollectionsOpen(false); setSearchOpen(false); setAccountOpen(false); setBagOpen(false); setSelectedProduct(null); setCatalog(null); setInfo(null); } };
    document.addEventListener('keydown', closeOnEscape);
    return () => document.removeEventListener('keydown', closeOnEscape);
  },[menuOpen,searchOpen,accountOpen,bagOpen,selectedProduct,catalog,info]);

  function openCatalog(title, items, lookbook = false) {
    setCatalog({ title, items, lookbook });
  }

  async function subscribe(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const email = new FormData(form).get('email');
    try {
      const response = await fetch('/api/newsletter',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email})});
      const data = await response.json();
      setFormMessage(response.ok ? "Thank you. We'll be in touch." : data.message || 'Please try again.');
      if (response.ok) form.reset();
    } catch { setFormMessage('The service is temporarily unavailable.'); }
  }

  return (
    <>
      <header className={`site-header ${scrolled?'scrolled':''}`}>
        <div className="header-main">
          <div className="header-left desktop-only"><button type="button" className="utility-link search-trigger" onClick={()=>setSearchOpen(true)}><Icon name="search"/><span>Search</span></button><Link className="text-button" href="/stores">Visit our store</Link></div>
          <button className="menu-trigger mobile-only" aria-expanded={menuOpen} aria-controls="mobile-menu" aria-label="Open menu" onClick={()=>setMenuOpen(true)}><span/><span/></button>
          <Link className="wordmark" href="/" aria-label="Sri Bhavani Designer Boutique home"><span>Sri Bhavani</span><small>Designer Boutique</small></Link>
          <div className="header-right desktop-only"><Link href="/login">Account</Link><button type="button" onClick={()=>setCatalog({title:'Wishlist',items:wishlist.map(storefrontProduct).filter(Boolean)})}><Icon name="heart"/><span>Wishlist ({wishlist.length})</span></button><button type="button" onClick={()=>setBagOpen(true)}>Bag ({bagCount})</button></div>
          <button type="button" className="mobile-bag mobile-only" aria-label={`Shopping bag, ${bagCount} items`} onClick={()=>setBagOpen(true)}><Icon name="bag"/></button>
        </div>
        <nav className="desktop-nav" aria-label="Primary navigation">
          <button className="nav-link" aria-expanded={megaOpen} aria-controls="desktop-collections-menu" onClick={()=>setMegaOpen(!megaOpen)}>Shop Collections</button>
          <a className="nav-link" href="#atelier">Our Craft</a><Link className="nav-link" href="/stores">Visit and pickup</Link><Link className="nav-link" href="/contact">Contact</Link>
        </nav>
        <div className={`mega-menu ${megaOpen?'open':''}`} id="desktop-collections-menu" aria-hidden={!megaOpen}>
          <div className="mega-columns">{collectionLinks.map(([label,href])=><Link className="mega-category-link" href={href} key={href}>{label}<span aria-hidden="true">→</span></Link>)}</div>
        </div>
      </header>

      <div className={`mobile-menu ${menuOpen?'open':''}`} id="mobile-menu" role="dialog" aria-modal={menuOpen} aria-label="Main menu" aria-hidden={!menuOpen}>
        <button className="mobile-close" aria-label="Close menu" onClick={()=>setMenuOpen(false)}><span/><span/></button>
        <nav aria-label="Mobile navigation">
          <button className="mobile-nav-collections" type="button" aria-expanded={mobileCollectionsOpen} aria-controls="mobile-collections-menu" onClick={()=>setMobileCollectionsOpen(!mobileCollectionsOpen)}>Shop collections<span aria-hidden="true">{mobileCollectionsOpen?'−':'+'}</span></button>
          {mobileCollectionsOpen&&<div className="mobile-collection-links" id="mobile-collections-menu">{collectionLinks.map(([label,href])=><Link href={href} key={href} onClick={()=>{setMenuOpen(false);setMobileCollectionsOpen(false)}}>{label}</Link>)}</div>}
          <a href="#atelier" onClick={()=>setMenuOpen(false)}>Our craft</a>
          <Link href="/contact?subject=Custom%20design%20request#custom-request" onClick={()=>setMenuOpen(false)}>Custom blouse request</Link>
          <Link href="/stores" onClick={()=>setMenuOpen(false)}>Visit and pickup</Link>
          <Link href="/contact" onClick={()=>setMenuOpen(false)}>Contact</Link>
        </nav>
        <div className="mobile-utilities"><button type="button" onClick={()=>{setMenuOpen(false);setSearchOpen(true)}}>Search</button><Link href="/login" onClick={()=>setMenuOpen(false)}>Account</Link><button type="button" onClick={()=>{setMenuOpen(false);setCatalog({title:'Wishlist',items:wishlist.map(storefrontProduct).filter(Boolean)})}}>Wishlist ({wishlist.length})</button></div>
        <div className="mobile-menu-social">
          {whatsappUrl ? (
            <a className="button button-dark" href={whatsappUrl} target="_blank" rel="noreferrer">WhatsApp</a>
          ) : (
            <Link className="button button-dark" href="/contact?subject=Custom%20design%20request#custom-request" onClick={()=>setMenuOpen(false)}>Custom request</Link>
          )}
          <a className="button button-outline" href={storeSettings.instagramUrl} target="_blank" rel="noreferrer">Instagram</a>
        </div>
      </div>

      <main id="main">
        <section className="hero">
          <div className="hero-content">
            <p className="eyebrow hero-label">Custom blouses and bridal wear</p>
            <h1 className="hero-title">Tradition, tailored<br/>for your moments.</h1>
            <div className="hero-actions">
              <Link className="button button-light" href="/search">Explore designs</Link>
              <Link className="button button-outline" href="/contact?subject=Custom%20design%20request#custom-request">Request a custom blouse</Link>
            </div>
          </div>
          <picture className="hero-media">
            <source media="(max-width: 767px)" srcSet="/brand/home-mobile.webp" type="image/webp"/>
            <img src="/brand/home-desktop.webp" width="2560" height="1440" fetchPriority="high" decoding="async" alt="Back view of a bridal blouse with maroon silk and gold maggam peacock embroidery"/>
          </picture>
        </section>

        <section className="section arrivals" id="new-arrivals"><div className="container"><div className="section-heading reveal"><h2>Signature Work</h2><Link href="/collections/new-arrivals" className="text-link">View all <span>→</span></Link></div><div className="product-grid">{products.map((p,i)=><article className="product-card reveal" key={p[0]} onClick={()=>{setSelectedProduct(p);setSelectedSize('');setQuantity(1);setPurchaseMessage('')}}><button type="button" className="home-product-link"><div className="sb-photo-placeholder sb-home-card-photo"><span>Photo coming soon</span></div><p className="home-product-category">{['Bridal blouses','Bridal blouses','Kids collection','Designer dresses'][i]}</p><h3>{p[0]}</h3><p>{p[1]}</p></button><button className={`heart ${wishlist.some(saved=>saved.slug===productSlugs[i])?'selected':''}`} aria-label={`${wishlist.some(saved=>saved.slug===productSlugs[i])?'Remove':'Add'} ${p[0]} ${wishlist.some(saved=>saved.slug===productSlugs[i])?'from':'to'} wishlist`} aria-pressed={wishlist.some(saved=>saved.slug===productSlugs[i])} onClick={event=>{event.stopPropagation();const item=productRecord(p);setWishlist(current=>current.some(saved=>saved.slug===item.slug)?current.filter(saved=>saved.slug!==item.slug):[...current,item])}}><Icon name="heart"/></button></article>)}</div></div></section>

        <section className="editorial">
          <img
            src="/brand/bridal-vision.webp"
            width={2560}
            height={1100}
            loading="lazy"
            alt="Low-key editorial portrait of a bride in a deep red and gold embroidered silk blouse and sheer maroon dupatta with temple jewellery against a dark charcoal background"
          />
          <div className="editorial-content reveal"><p>Where tradition meets your vision.</p><Link href="/collections/bridal-blouses" className="button button-light">Explore the bridal edit</Link></div>
        </section>

        <section className="section story" id="atelier">
          <div className="container story-grid">
            <div className="story-copy reveal">
              <p className="eyebrow dark-eyebrow">Sri Bhavani Studio</p>
              <h2>Tailored with love,<br/>crafted with perfection.</h2>
              <p>From custom blouses and bridal wear to designer dresses and hand embroidery, every piece is thoughtfully designed around you. Shop our collections online, then collect your order from our Ram Nagar boutique.</p>
              <Link className="text-link" href="/search">Explore collections <span>→</span></Link>
            </div>
            <img
              className="story-image reveal"
              src="/brand/tailored-studio.webp"
              width={1600}
              height={2000}
              loading="lazy"
              alt="Designer marking deep green silk with tailor's chalk at a wooden studio cutting table in front of a deep teal wall and maroon embroidered dress form"
            />
          </div>
        </section>

        <section className="section craft">
          <div className="container">
            <h2 className="craft-title reveal">In the details</h2>
            <div className="craft-grid">
              <figure className="reveal">
                <div className="craft-media">
                  <img
                    src="/brand/craft-embroidery.webp"
                    width={1200}
                    height={800}
                    loading="lazy"
                    alt="Artisan hands working fine gold zari embroidery with a needle and gold beads on emerald-green silk stretched on a wooden adda frame"
                  />
                </div>
                <figcaption>
                  <small className="craft-step">01 · Craft</small>
                  <strong>Hand embroidery</strong>
                  <span>Stitch by stitch</span>
                </figcaption>
              </figure>
              <figure className="reveal">
                <div className="craft-media">
                  <img
                    src="/brand/craft-design.webp"
                    width={1200}
                    height={800}
                    loading="lazy"
                    alt="Top-down view of hand-drawn blouse sketches, jewel-toned fabric swatches, measuring tape, tailor's chalk, and a hand sketching on a dark walnut table"
                  />
                </div>
                <figcaption>
                  <small className="craft-step">02 · Bespoke</small>
                  <strong>Custom design</strong>
                  <span>Designed around you</span>
                </figcaption>
              </figure>
              <figure className="reveal">
                <div className="craft-media">
                  <img
                    src="/brand/craft-finish.webp"
                    width={1200}
                    height={800}
                    loading="lazy"
                    alt="Hands carefully folding a mustard and maroon silk blouse into soft tissue paper tied with gold thread on a deep forest-green surface"
                  />
                </div>
                <figcaption>
                  <small className="craft-step">03 · Presentation</small>
                  <strong>Thoughtful finish</strong>
                  <span>Finished with care</span>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <section className="section categories" id="collections">
          <div className="container">
            <div className="section-heading categories-heading reveal">
              <div>
                <p className="eyebrow dark-eyebrow">Curated for every occasion</p>
                <h2>Shop by Collection</h2>
              </div>
              <Link className="text-link" href="/collections/new-arrivals">View all <span>→</span></Link>
            </div>
            <div className="category-grid">
            <Link
              href="/collections/bridal-blouses"
              className="category-card reveal"
            >
              <img
                src="/brand/tile-bridal-blouses.webp"
                width={1200}
                height={900}
                loading="lazy"
                alt="Deep red silk bridal blouse with gold maggam work and pearls on a wooden dress form against a deep burgundy wall"
              />
              <span>Bridal Blouses</span>
              <b>→</b>
            </Link>
            <Link
              href="/collections/kids-pattu-lehengas"
              className="category-card reveal"
            >
              <img
                src="/brand/tile-kids-collection.webp"
                width={1200}
                height={900}
                loading="lazy"
                alt="Young girl twirling in a bright magenta and gold pattu langa with jasmine flowers in her braid against a sunny mustard-yellow wall"
              />
              <span>Kids Collection</span>
              <b>→</b>
            </Link>
            <Link
              href="/collections/designer-dresses"
              className="category-card reveal"
            >
              <img
                src="/brand/tile-designer-dresses.webp"
                width={1200}
                height={900}
                loading="lazy"
                alt="Woman walking in a floor-length emerald-green indo-western gown with subtle gold neckline embroidery against a dusty-blue studio wall"
              />
              <span>Designer Dresses</span>
              <b>→</b>
            </Link>
            </div>
          </div>
        </section>

        <section className="section pickup-service" id="pickup"><div className="container service-content reveal"><p className="eyebrow">Easy in-store collection</p><h2>Shop online.<br/>Pick up in store.</h2><p>Choose your favourite design, place your order online, and collect it from Sri Bhavani Designer Boutique in Ram Nagar, Hyderabad.</p><div className="service-columns"><div><strong>1 · Choose your design</strong><span>Browse bridal blouses, Maggam work and more.</span></div><div><strong>2 · Place your order</strong><span>Share your contact details and order notes.</span></div><div><strong>3 · Collect in store</strong><span>We'll contact you when your order is ready.</span></div></div><a className="button button-light" href="#collections">Shop collections</a></div></section>

        <section className="press"><div className="container press-row"><span>Custom Blouses</span><span>Bridal Wear</span><span>Maggam Work</span><span>Hand Embroidery</span><span>Kids Lehenga</span></div></section>

        <section className="section newsletter"><div className="newsletter-inner reveal"><h2>Stay inspired.</h2><p>Receive bridal ideas, new embroidery styles and atelier updates.</p><form onSubmit={subscribe}><label className="sr-only" htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" placeholder="Email address" required/><button type="submit">Subscribe</button></form><p className="form-success" role="status" aria-live="polite">{formMessage}</p></div></section>
      </main>

      {searchOpen && (() => {
        const trimmedQuery = searchTerm.trim();
        const liveResults = trimmedQuery ? searchProducts(trimmedQuery, catalogDesigns) : [];
        const searchCorrection = trimmedQuery && liveResults.length === 0 ? suggestCorrection(trimmedQuery, catalogDesigns) : '';
        return (
          <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Search">
            <div className="modal search-modal">
              <button type="button" className="modal-close" aria-label="Close search" onClick={() => setSearchOpen(false)}>×</button>
              <p className="eyebrow">Search the collection</p>
              <div className="sb-search-input-wrap">
                <input
                  className="search-input"
                  autoFocus
                  value={searchTerm}
                  onChange={event => setSearchTerm(event.target.value)}
                  onKeyDown={event => { if (event.key === 'Enter') event.preventDefault(); }}
                  placeholder="Type blouse, maggam, zardosi, pattu lehenga..."
                />
                {searchTerm && (
                  <button type="button" className="sb-search-clear" aria-label="Clear search" onClick={() => setSearchTerm('')}>Clear</button>
                )}
              </div>
              {!trimmedQuery ? (
                <div className="popular-searches">
                  <p>Popular searches</p>
                  {['Bridal blouse', 'Maggam work', 'Zardosi', 'Pattu lehenga', 'Designer dress'].map(term => (
                    <button type="button" key={term} onClick={() => setSearchTerm(term)}>{term}</button>
                  ))}
                </div>
              ) : (
                <div className="search-results sb-search-results" aria-live="polite">
                  {liveResults.length > 0 ? (
                    <>
                      {liveResults.slice(0, 8).map(item => (
                        <Link
                          key={item.slug}
                          href={`/products/${item.slug}`}
                          className="sb-search-result-row"
                          onClick={() => setSearchOpen(false)}
                        >
                          <span className="sb-search-result-title">
                            <strong>{item.name}</strong>
                            <small>{item.category} · {item.workType} · {item.fabric}</small>
                          </span>
                          <span className="sb-search-result-action">Price on request →</span>
                        </Link>
                      ))}
                      {liveResults.length > 8 && (
                        <Link
                          href={`/search?q=${encodeURIComponent(trimmedQuery)}`}
                          className="sb-search-view-all"
                          onClick={() => setSearchOpen(false)}
                        >
                          View all {liveResults.length} matching designs →
                        </Link>
                      )}
                    </>
                  ) : (
                    <div className="sb-search-empty-wrap">
                      <p className="search-empty">No designs match &ldquo;{trimmedQuery}&rdquo;.</p>
                      {searchCorrection && (
                        <p className="did-you-mean">
                          Did you mean <button type="button" onClick={() => setSearchTerm(searchCorrection)}>{searchCorrection}</button>?
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        );
      })()}

      {accountOpen && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Account"><div className="modal small-modal"><button type="button" className="modal-close" aria-label="Close account" onClick={()=>setAccountOpen(false)}>×</button><p className="eyebrow">Account</p><h2>Welcome back.</h2><form className="appointment-form" onSubmit={event=>{event.preventDefault();setAccountMessage('Demo account sign-in received.')}}><input name="email" type="email" placeholder="Email address" required/><input name="password" type="password" placeholder="Password" required/><button type="submit" className="button button-dark">Sign in</button></form><p className="form-success" role="status">{accountMessage}</p></div></div>}

      {selectedProduct && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={selectedProduct[0]}><div className="modal product-modal"><button type="button" className="modal-close" aria-label="Close product details" onClick={()=>setSelectedProduct(null)}>×</button><div className="product-detail-grid"><div className="product-detail-image"><div className="sb-photo-placeholder sb-modal-photo"><span>Photo coming soon</span></div></div><div className="product-detail-copy"><p className="eyebrow">Custom bridal & occasion wear</p><h2>{selectedProduct[0]}</h2><p className="detail-price">{selectedProduct[1]}</p><p>Made to order with care. Choose your design and size, add it to your bag, and collect your order from our Ram Nagar boutique when it is ready.</p><div className="detail-options"><p>Size</p><div>{productRecord(selectedProduct).sizes.map(size=><button type="button" className={selectedSize===size?'selected':''} aria-pressed={selectedSize===size} key={size} onClick={()=>{setSelectedSize(size);setPurchaseMessage('')}}>{size}</button>)}</div></div><div className="quantity-control"><span>Quantity</span><button type="button" aria-label="Decrease quantity" onClick={()=>setQuantity(value=>Math.max(1,value-1))}>−</button><span>{quantity}</span><button type="button" aria-label="Increase quantity" onClick={()=>setQuantity(value=>value+1)}>+</button></div><p className="inline-message" role="status">{purchaseMessage}</p><div className="detail-actions"><button type="button" className="button button-dark" onClick={()=>{if(!selectedSize){setPurchaseMessage('Please choose a size before adding this piece.');return}const item=productRecord(selectedProduct);setBagItems(items=>{const existing=items.findIndex(saved=>saved.slug===item.slug&&saved.size===selectedSize);if(existing<0)return [...items,{...item,size:selectedSize,quantity}];return items.map((saved,index)=>index===existing?{...saved,quantity:saved.quantity+quantity}:saved)});setSelectedProduct(null);setBagOpen(true)}}>Add to bag</button><button type="button" className="button button-dark" onClick={()=>{const item=productRecord(selectedProduct);setWishlist(items=>items.some(saved=>saved.slug===item.slug)?items.filter(saved=>saved.slug!==item.slug):[...items,item]);setPurchaseMessage('Wishlist updated.')}}>{wishlist.some(item=>item.slug===productSlugs[products.indexOf(selectedProduct)])?'Remove from wishlist':'Add to wishlist'}</button></div><Link className="text-link" href="/collections/new-arrivals" onClick={()=>setSelectedProduct(null)}>Browse full catalogue <span>→</span></Link><p className="pickup-note">Pickup only · Sri Bhavani Designer Boutique, Ram Nagar</p><dl className="detail-facts"><div><dt>Craft</dt><dd>Made to order by our boutique team</dd></div><div><dt>Collection</dt><dd>Collect in store when we notify you</dd></div><div><dt>Care</dt><dd>Specialist dry clean only</dd></div></dl></div></div></div></div>}

      {catalog && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={catalog.title}><div className="modal catalog-modal">      <div className="catalog-header"><div><p className="eyebrow">Sri Bhavani Designer Boutique</p><h2>{catalog.title}</h2></div><button type="button" className="modal-close" aria-label="Close catalog" onClick={()=>setCatalog(null)}>×</button></div>{catalog.items.length===0?<div className="catalog-empty"><p>Your wishlist is empty.</p><button type="button" className="button button-dark" onClick={()=>setCatalog(null)}>Explore new arrivals</button></div>:<div className={`catalog-grid ${catalog.lookbook?'lookbook-grid':''}`}>{catalog.items.map(p=><button type="button" className="catalog-card" key={p[0]} onClick={()=>{setCatalog(null);setSelectedProduct(p)}}><span><strong>{p[0]}</strong><small>{p[1]}</small></span></button>)}</div>}</div></div>}

      {bagOpen && <div className="modal-backdrop bag-drawer-backdrop" role="dialog" aria-modal="true" aria-label="Shopping bag"><aside className="modal bag-drawer"><button type="button" className="modal-close" aria-label="Close bag" onClick={()=>setBagOpen(false)}>×</button><p className="eyebrow">Collect in store</p><h2>{bagItems.length?'Your order':'Your order is empty.'}</h2>{bagItems.length?<><div className="bag-list">{bagItems.map(item=><div key={`${item.slug}-${item.size}`}><span><strong>{item.name}</strong><small>Size {item.size} · Qty {item.quantity} · {money(item.price)}</small><span className="bag-quantity"><button type="button" aria-label={`Decrease ${item.name} quantity`} onClick={()=>setBagItems(items=>items.map(saved=>saved.slug===item.slug&&saved.size===item.size?{...saved,quantity:Math.max(1,saved.quantity-1)}:saved))}>−</button><span>{item.quantity}</span><button type="button" aria-label={`Increase ${item.name} quantity`} onClick={()=>setBagItems(items=>items.map(saved=>saved.slug===item.slug&&saved.size===item.size?{...saved,quantity:saved.quantity+1}:saved))}>+</button><button className="bag-remove" type="button" aria-label={`Remove ${item.name}`} onClick={()=>setBagItems(items=>items.filter(saved=>saved.slug!==item.slug||saved.size!==item.size))}>Remove</button></span></span></div>)}</div><p className="bag-shipping-note">Pickup from Sri Bhavani Designer Boutique, Ram Nagar. Price confirmed by the boutique.</p><Link className="button button-dark bag-checkout" href="/checkout" onClick={()=>setBagOpen(false)}>Continue to pickup</Link><Link className="bag-view-link" href="/cart" onClick={()=>setBagOpen(false)}>View order</Link></>:<button type="button" className="button button-dark" onClick={()=>{setBagOpen(false);setCatalog({title:'Signature Work',items:products})}}>Explore designs</button>}</aside></div>}

      {info && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label={info.title}><div className="modal small-modal"><button type="button" className="modal-close" aria-label="Close" onClick={()=>setInfo(null)}>×</button><p className="eyebrow">Sri Bhavani Designer Boutique</p><h2>{info.title}</h2><p>{info.body}</p><button type="button" className="button button-dark" onClick={()=>setInfo(null)}>Close</button></div></div>}

      <footer className="footer" id="footer"><div className="container"><div className="footer-wordmark">Sri Bhavani</div><div className="footer-grid"><div><h3>Collections</h3><a href="#collections">Bridal blouses</a><a href="#collections">Designer dresses</a><a href="#collections">Kids pattu lehenga</a><button type="button" onClick={()=>setCatalog({title:'Signature Work',items:products})}>All work</button></div><div><h3>Client care</h3><Link href="/stores">Pickup information</Link><Link href="/size-guide">Size guide</Link><Link href="/care">Care guide</Link><Link href="/faq">FAQ</Link><Link href="/contact">Contact</Link></div><div><h3>Studio</h3><Link href="/atelier">Our craft</Link><Link href="/lookbook">Design catalogue</Link><Link href="/journal">Journal</Link><Link href="/stores">Store details</Link></div><div><h3>Follow</h3><a href={storeSettings.instagramUrl} target="_blank" rel="noreferrer">Instagram · {storeSettings.instagramHandle}</a></div></div><div className="footer-bottom"><span>Hyderabad | INR</span><span>© 2026 Sri Bhavani Designer Boutique</span><span><button type="button" onClick={()=>setInfo({title:'Privacy',body:'We use submitted details only to respond to enquiries and provide requested boutique services.'})}>Privacy</button><button type="button" onClick={()=>setInfo({title:'Terms',body:'Custom orders, prices and collection dates are confirmed directly with the boutique.'})}>Terms</button></span></div></div></footer>
      <CookieNotice />
    </>
  );
}
