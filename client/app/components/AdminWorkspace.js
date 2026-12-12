'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { collectionRoutes } from '../catalogData';
import { pickupLocationLabel, storeSettings } from '../storeSettings';
import { useCatalogDesigns } from './useStoredItems';

const navItems = [
  { id: 'overview', label: 'Dashboard', href: '/admin' },
  { id: 'orders', label: 'Pickup Orders', href: '/admin/orders' },
  { id: 'designs', label: 'Design Catalogue', href: '/admin/designs' },
  { id: 'settings', label: 'Boutique Details', href: '/admin/settings' }
];

const initialOrders = [
  {
    id: 'SB-2041',
    client: 'Lakshmi Narayana',
    phone: 'In-store enquiry',
    design: 'Bridal Maggam Blouse',
    notes: 'Maroon silk · elbow sleeve · pearl border',
    date: 'Today',
    status: 'In progress'
  },
  {
    id: 'SB-2040',
    client: 'Divya Reddy',
    phone: 'In-store enquiry',
    design: 'Kids Pattu Lehenga',
    notes: '5–7 years · magenta & gold zari',
    date: 'Yesterday',
    status: 'Ready for pickup'
  },
  {
    id: 'SB-2039',
    client: 'Sravani Kulkarni',
    phone: 'In-store enquiry',
    design: 'Custom Peacock Blouse',
    notes: 'Emerald silk · deep back with tassels',
    date: '3 days ago',
    status: 'Collected'
  }
];

const orderStatuses = ['New request', 'In progress', 'Ready for pickup', 'Collected'];

const statusSlug = status => {
  if (status === 'Ready for pickup') return 'ready';
  if (status === 'Collected') return 'done';
  if (status === 'In progress') return 'progress';
  return 'new';
};

function readImageAsDataUrl(file, callback) {
  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = () => {
      const maxWidth = 720;
      const scale = img.width > maxWidth ? maxWidth / img.width : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
      callback(canvas.toDataURL('image/jpeg', 0.82));
    };
    img.src = String(reader.result || '');
  };
  reader.readAsDataURL(file);
}

export default function AdminWorkspace({ section = 'overview' }) {
  const rawSection = section.split('/')[0].toLowerCase();
  const activeTab =
    rawSection === 'orders' ? 'orders'
      : rawSection === 'designs' || rawSection === 'products' ? 'designs'
        : rawSection === 'settings' ? 'settings'
          : 'overview';

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [orderFilter, setOrderFilter] = useState('All');
  const [collectionFilter, setCollectionFilter] = useState('All');
  const [orders, setOrders] = useState(initialOrders);
  const [designs, setDesigns] = useCatalogDesigns();
  const [orderModalOpen, setOrderModalOpen] = useState(false);
  const [designModalOpen, setDesignModalOpen] = useState(false);
  const [designImagesPreview, setDesignImagesPreview] = useState([]);
  const [notice, setNotice] = useState('');
  const [boutiqueForm, setBoutiqueForm] = useState({
    name: storeSettings.name,
    instagramHandle: storeSettings.instagramHandle,
    street: storeSettings.address.street,
    area: `${storeSettings.address.area}, ${storeSettings.address.city} ${storeSettings.address.postalCode}`,
    phone: storeSettings.phone.confirmed ? storeSettings.phone.display : '',
    hours: storeSettings.openingHours.display || '9:00 AM – 9:00 PM'
  });

  useEffect(() => {
    try {
      const savedOrders = JSON.parse(localStorage.getItem('sb-admin-orders') || 'null');
      if (Array.isArray(savedOrders) && savedOrders.length) setOrders(savedOrders);
    } catch {
      // Keep default sample orders when localStorage is unavailable.
    }
  }, []);

  function flash(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3200);
  }

  function persistOrders(updater) {
    setOrders(current => {
      const next = updater(current);
      try { localStorage.setItem('sb-admin-orders', JSON.stringify(next)); } catch {}
      return next;
    });
  }

  function updateOrderStatus(orderId, nextStatus) {
    persistOrders(current => current.map(order => (order.id === orderId ? { ...order, status: nextStatus } : order)));
    flash(`Order ${orderId} updated to "${nextStatus}".`);
  }

  function deleteOrder(orderId) {
    persistOrders(current => current.filter(order => order.id !== orderId));
    flash(`Removed order ${orderId}.`);
  }

  function addOrder(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const nextOrder = {
      id: `SB-${Math.floor(2042 + Math.random() * 800)}`,
      client: String(values.client || '').trim(),
      phone: String(values.phone || '').trim() || 'In-store enquiry',
      design: String(values.design || '').trim(),
      notes: String(values.notes || '').trim() || 'Measurements taken in store',
      date: 'Just now',
      status: 'New request'
    };
    persistOrders(current => [nextOrder, ...current]);
    setOrderModalOpen(false);
    flash(`Added pickup order ${nextOrder.id}.`);
  }

  function handleNewDesignPhoto(event) {
    const files = Array.from(event.currentTarget.files || []).slice(0, 6);
    if (!files.length) return;
    const collected = [];
    files.forEach(file => {
      readImageAsDataUrl(file, dataUrl => {
        collected.push(dataUrl);
        if (collected.length === files.length) {
          setDesignImagesPreview(current => [...current, ...collected].slice(0, 6));
        }
      });
    });
  }

  function handleCardPhotoUpload(slug, name, event) {
    const files = Array.from(event.currentTarget.files || []).slice(0, 6);
    if (!files.length) return;
    const collected = [];
    files.forEach(file => {
      readImageAsDataUrl(file, dataUrl => {
        collected.push(dataUrl);
        if (collected.length === files.length) {
          setDesigns(current => current.map(item => (
            item.slug === slug
              ? { ...item, image: collected[0], images: collected }
              : item
          )));
          flash(`${collected.length} photo${collected.length === 1 ? '' : 's'} updated for "${name}".`);
        }
      });
    });
    event.currentTarget.value = '';
  }

  function addDesign(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const name = String(values.name || '').trim();
    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
    const urlPhoto = String(values.imageUrl || '').trim();
    const allImages = designImagesPreview.length ? designImagesPreview : (urlPhoto ? [urlPhoto] : []);
    const nextDesign = {
      slug,
      name,
      category: String(values.category || 'Bridal Blouses'),
      workType: String(values.workType || 'Maggam work'),
      fabric: String(values.fabric || 'Silk'),
      color: String(values.color || 'Maroon'),
      occasion: 'Bridal',
      type: String(values.type || 'Made to order'),
      age: [],
      tags: [],
      image: allImages[0] || '',
      images: allImages,
      price: null
    };
    setDesigns(current => [nextDesign, ...current]);
    setDesignImagesPreview([]);
    setDesignModalOpen(false);
    flash(`"${name}" added to catalogue.`);
  }

  function removeDesign(slug, name) {
    setDesigns(current => current.filter(item => item.slug !== slug));
    flash(`Removed "${name}" from catalogue.`);
  }

  function saveBoutiqueSettings(event) {
    event.preventDefault();
    flash('Preview saved. Update client/app/storeSettings.js to publish permanently.');
  }

  const collections = Object.values(collectionRoutes).filter(name => name !== 'New Arrivals');

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter(order => {
      const matchesFilter = orderFilter === 'All' || order.status === orderFilter;
      const matchesQuery = !q || [order.id, order.client, order.design, order.notes].join(' ').toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [orders, orderFilter, search]);

  const filteredDesigns = useMemo(() => {
    const q = search.trim().toLowerCase();
    return designs.filter(item => {
      const matchesCollection = collectionFilter === 'All' || item.category === collectionFilter;
      const matchesQuery = !q || [item.name, item.category, item.workType, item.fabric, item.color].join(' ').toLowerCase().includes(q);
      return matchesCollection && matchesQuery;
    });
  }, [designs, collectionFilter, search]);

  const counts = {
    active: orders.filter(o => o.status === 'New request' || o.status === 'In progress').length,
    ready: orders.filter(o => o.status === 'Ready for pickup').length,
    collected: orders.filter(o => o.status === 'Collected').length,
    totalDesigns: designs.length
  };

  const pageMeta = {
    overview: { title: 'Dashboard', subtitle: 'At-a-glance view of custom work, pickups, and your catalogue.' },
    orders: { title: 'Pickup Orders', subtitle: 'Manage custom blouse requests and in-store collection status.' },
    designs: { title: 'Design Catalogue', subtitle: 'Add designs, upload photos, and manage what shoppers see live.' },
    settings: { title: 'Boutique Details', subtitle: 'Store address, contact confirmation status, and pickup info.' }
  }[activeTab];

  return (
    <div className="adm-shell">
      <aside className={`adm-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="adm-brand">
          <Link href="/" className="adm-wordmark">
            <span>Sri Bhavani</span>
            <small>Boutique Admin</small>
          </Link>
          <button
            type="button"
            className="adm-sidebar-close"
            aria-label="Close navigation"
            onClick={() => setSidebarOpen(false)}
          >
            ×
          </button>
        </div>

        <p className="adm-nav-title">Menu</p>
        <nav aria-label="Admin navigation">
          {navItems.map(item => (
            <Link
              key={item.id}
              href={item.href}
              className={activeTab === item.id ? 'is-active' : ''}
              onClick={() => setSidebarOpen(false)}
            >
              <span>{item.label}</span>
              {item.id === 'orders' && <em className="adm-nav-badge">{counts.active + counts.ready}</em>}
              {item.id === 'designs' && <em className="adm-nav-badge">{counts.totalDesigns}</em>}
            </Link>
          ))}
        </nav>

        <div className="adm-sidebar-foot">
          <p className="adm-location-note">{pickupLocationLabel}</p>
          <Link href="/" className="adm-foot-link">↗ View live storefront</Link>
          <Link href="/admin/login" className="adm-foot-link is-muted">Sign out</Link>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          className="adm-scrim"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="adm-main">
        <header className="adm-topbar">
          <button
            type="button"
            className="adm-menu-btn"
            aria-label="Open menu"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>

          <label className="adm-search">
            <span className="sr-only">Search orders or designs</span>
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={activeTab === 'designs' ? 'Search designs, work, fabric...' : 'Search orders, clients, notes...'}
            />
          </label>

          <div className="adm-top-actions">
            <button type="button" className="adm-btn-secondary" onClick={() => setDesignModalOpen(true)}>
              + Add Design
            </button>
            <button type="button" className="adm-btn-primary" onClick={() => setOrderModalOpen(true)}>
              + New Order
            </button>
          </div>
        </header>

        <main className="adm-content">
          <div className="adm-page-head">
            <div>
              <p className="adm-eyebrow">Sri Bhavani Workspace</p>
              <h1>{pageMeta.title}</h1>
              <p className="adm-subtitle">{pageMeta.subtitle}</p>
            </div>
          </div>

          {activeTab === 'overview' && (
            <>
              <section className="adm-stats" aria-label="Boutique metrics">
                <article className="adm-stat is-maroon">
                  <span>Active Orders</span>
                  <strong>{counts.active}</strong>
                  <small>New &amp; in tailoring</small>
                </article>
                <article className="adm-stat is-emerald">
                  <span>Ready for Pickup</span>
                  <strong>{counts.ready}</strong>
                  <small>Awaiting collection</small>
                </article>
                <article className="adm-stat is-gold">
                  <span>Collected</span>
                  <strong>{counts.collected}</strong>
                  <small>Completed in store</small>
                </article>
                <article className="adm-stat is-ink">
                  <span>Catalogue Designs</span>
                  <strong>{counts.totalDesigns}</strong>
                  <small>Across {collections.length} collections</small>
                </article>
              </section>

              <div className="adm-dashboard-grid">
                <section className="adm-card">
                  <div className="adm-card-head">
                    <div>
                      <h2>Recent Pickup Orders</h2>
                      <p>Change status as work progresses</p>
                    </div>
                    <Link href="/admin/orders" className="adm-text-link">View all →</Link>
                  </div>

                  <div className="adm-order-list">
                    {orders.slice(0, 5).map(order => (
                      <article className="adm-order-item" key={order.id}>
                        <div className="adm-order-info">
                          <div className="adm-order-top">
                            <strong>{order.id}</strong>
                            <span className="adm-order-client">{order.client}</span>
                            <small>{order.date}</small>
                          </div>
                          <p className="adm-order-design">{order.design}</p>
                          <p className="adm-order-notes">{order.notes}</p>
                        </div>
                        <select
                          aria-label={`Status for ${order.id}`}
                          className={`adm-status is-${statusSlug(order.status)}`}
                          value={order.status}
                          onChange={event => updateOrderStatus(order.id, event.target.value)}
                        >
                          {orderStatuses.map(status => <option key={status} value={status}>{status}</option>)}
                        </select>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="adm-card">
                  <div className="adm-card-head">
                    <div>
                      <h2>Collections</h2>
                      <p>Designs live on your storefront</p>
                    </div>
                    <Link href="/admin/designs" className="adm-text-link">Manage →</Link>
                  </div>

                  <div className="adm-col-bars">
                    {collections.map(name => {
                      const count = designs.filter(item => item.category === name).length;
                      const pct = designs.length ? Math.round((count / designs.length) * 100) : 0;
                      return (
                        <div className="adm-col-bar-row" key={name}>
                          <div className="adm-col-bar-meta">
                            <span>{name}</span>
                            <strong>{count}</strong>
                          </div>
                          <div className="adm-col-track">
                            <span style={{ width: `${Math.max(pct, 6)}%` }} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="adm-launch-box">
                    <h3>Store Verification</h3>
                    <div className="adm-status-pills">
                      <span className={storeSettings.address.confirmed ? 'is-ok' : 'is-pending'}>
                        Address: {storeSettings.address.confirmed ? 'Confirmed' : 'Pending'}
                      </span>
                      <span className={storeSettings.phone.confirmed ? 'is-ok' : 'is-pending'}>
                        Phone: {storeSettings.phone.confirmed ? 'Confirmed' : 'Pending'}
                      </span>
                    </div>
                    <Link href="/admin/settings" className="adm-text-link">Review boutique details →</Link>
                  </div>
                </section>
              </div>
            </>
          )}

          {activeTab === 'orders' && (
            <section className="adm-card">
              <div className="adm-filter-tabs" role="tablist" aria-label="Order status filter">
                {['All', ...orderStatuses].map(tab => {
                  const tabCount = tab === 'All' ? orders.length : orders.filter(o => o.status === tab).length;
                  return (
                    <button
                      key={tab}
                      type="button"
                      role="tab"
                      aria-selected={orderFilter === tab}
                      className={orderFilter === tab ? 'is-active' : ''}
                      onClick={() => setOrderFilter(tab)}
                    >
                      {tab} ({tabCount})
                    </button>
                  );
                })}
              </div>

              <div className="adm-order-list">
                {filteredOrders.length ? filteredOrders.map(order => (
                  <article className="adm-order-item" key={order.id}>
                    <div className="adm-order-info">
                      <div className="adm-order-top">
                        <strong>{order.id}</strong>
                        <span className="adm-order-client">{order.client}</span>
                        <small>{order.date} · {order.phone}</small>
                      </div>
                      <p className="adm-order-design">{order.design}</p>
                      <p className="adm-order-notes">{order.notes}</p>
                    </div>
                    <div className="adm-order-controls">
                      <select
                        aria-label={`Status for ${order.id}`}
                        className={`adm-status is-${statusSlug(order.status)}`}
                        value={order.status}
                        onChange={event => updateOrderStatus(order.id, event.target.value)}
                      >
                        {orderStatuses.map(status => <option key={status} value={status}>{status}</option>)}
                      </select>
                      <button
                        type="button"
                        className="adm-danger-link"
                        onClick={() => deleteOrder(order.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </article>
                )) : (
                  <p className="adm-empty">No pickup orders match this filter.</p>
                )}
              </div>
            </section>
          )}

          {activeTab === 'designs' && (
            <section className="adm-card">
              <div className="adm-filter-tabs" role="tablist" aria-label="Collection filter">
                {['All', ...collections].map(cat => (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={collectionFilter === cat}
                    className={collectionFilter === cat ? 'is-active' : ''}
                    onClick={() => setCollectionFilter(cat)}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              {filteredDesigns.length ? (
                <div className="adm-design-grid">
                  {filteredDesigns.map(item => (
                    <article className="adm-design-card" key={item.slug}>
                      <div className="adm-design-media">
                        {item.image ? (
                          <img src={item.image} alt={item.name} loading="lazy" />
                        ) : (
                          <div className="adm-photo-empty"><span>No photo yet</span></div>
                        )}
                        <span className="adm-design-tag">{item.type}</span>
                      </div>

                      <div className="adm-design-body">
                        <p className="adm-design-cat">{item.category}</p>
                        <h3>{item.name}</h3>
                        <p className="adm-design-meta">{item.workType} · {item.fabric} · {item.color}</p>

                        <div className="adm-design-actions">
                          <label className="adm-upload-btn">
                            {item.image ? 'Change photos' : 'Add photos'}
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              onChange={event => handleCardPhotoUpload(item.slug, item.name, event)}
                            />
                          </label>
                          <Link href={`/products/${item.slug}`} className="adm-view-link">View</Link>
                          <button
                            type="button"
                            className="adm-danger-link"
                            onClick={() => removeDesign(item.slug, item.name)}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              ) : (
                <p className="adm-empty">No designs match your search or collection filter.</p>
              )}
            </section>
          )}

          {activeTab === 'settings' && (
            <section className="adm-card adm-settings-card">
              <form className="adm-form" onSubmit={saveBoutiqueSettings}>
                <div className="adm-form-grid">
                  <label>
                    <span>Boutique Name</span>
                    <input
                      value={boutiqueForm.name}
                      onChange={e => setBoutiqueForm(f => ({ ...f, name: e.target.value }))}
                      required
                    />
                  </label>
                  <label>
                    <span>Instagram Handle</span>
                    <input
                      value={boutiqueForm.instagramHandle}
                      onChange={e => setBoutiqueForm(f => ({ ...f, instagramHandle: e.target.value }))}
                      required
                    />
                  </label>
                </div>

                <label>
                  <span>Street Address ({storeSettings.address.confirmed ? 'Confirmed' : 'Pending confirmation'})</span>
                  <input
                    value={boutiqueForm.street}
                    onChange={e => setBoutiqueForm(f => ({ ...f, street: e.target.value }))}
                  />
                </label>

                <div className="adm-form-grid">
                  <label>
                    <span>Area &amp; City</span>
                    <input
                      value={boutiqueForm.area}
                      onChange={e => setBoutiqueForm(f => ({ ...f, area: e.target.value }))}
                    />
                  </label>
                  <label>
                    <span>Phone / WhatsApp ({storeSettings.phone.confirmed ? 'Confirmed' : 'Pending'})</span>
                    <input
                      value={boutiqueForm.phone}
                      placeholder="Add verified store phone"
                      onChange={e => setBoutiqueForm(f => ({ ...f, phone: e.target.value }))}
                    />
                  </label>
                </div>

                <label>
                  <span>Opening Hours ({storeSettings.openingHours.confirmed ? 'Confirmed' : 'Pending'})</span>
                  <input
                    value={boutiqueForm.hours}
                    onChange={e => setBoutiqueForm(f => ({ ...f, hours: e.target.value }))}
                  />
                </label>

                <p className="adm-info-banner">
                  Pickup-only mode is active. Live storefront contact details remain hidden until confirmed in <code>client/app/storeSettings.js</code>.
                </p>

                <div className="adm-form-actions">
                  <button type="submit" className="adm-btn-primary">Save Preview</button>
                  <Link href="/stores" className="adm-btn-secondary">Open Pickup Page</Link>
                </div>
              </form>
            </section>
          )}
        </main>
      </div>

      {orderModalOpen && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="adm-order-title">
          <form className="adm-modal" onSubmit={addOrder}>
            <div className="adm-modal-head">
              <h2 id="adm-order-title">New Pickup Order</h2>
              <button type="button" onClick={() => setOrderModalOpen(false)} aria-label="Close">×</button>
            </div>
            <label><span>Client Name</span><input name="client" required autoFocus /></label>
            <label><span>Phone (optional)</span><input name="phone" type="tel" /></label>
            <label><span>Design</span><input name="design" placeholder="e.g. Bridal Maggam Blouse" required /></label>
            <label><span>Measurement &amp; Embroidery Notes</span><textarea name="notes" rows={3} placeholder="Color, sleeve length, pickup date..." /></label>
            <div className="adm-modal-actions">
              <button type="button" className="adm-btn-secondary" onClick={() => setOrderModalOpen(false)}>Cancel</button>
              <button type="submit" className="adm-btn-primary">Save Order</button>
            </div>
          </form>
        </div>
      )}

      {designModalOpen && (
        <div className="adm-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="adm-design-title">
          <form className="adm-modal" onSubmit={addDesign}>
            <div className="adm-modal-head">
              <h2 id="adm-design-title">Add Catalogue Design</h2>
              <button type="button" onClick={() => { setDesignImagesPreview([]); setDesignModalOpen(false); }} aria-label="Close">×</button>
            </div>
            <label><span>Design Name</span><input name="name" placeholder="e.g. Bridal Zardosi Blouse" required autoFocus /></label>
            <div className="adm-form-grid">
              <label>
                <span>Collection</span>
                <select name="category">
                  {collections.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </label>
              <label>
                <span>Work Type</span>
                <select name="workType">
                  <option>Maggam work</option>
                  <option>Zardosi work</option>
                  <option>Hand embroidery</option>
                  <option>Computer embroidery</option>
                  <option>Simple</option>
                </select>
              </label>
            </div>
            <div className="adm-form-grid">
              <label><span>Fabric</span><input name="fabric" defaultValue="Silk" /></label>
              <label><span>Color</span><input name="color" defaultValue="Maroon" /></label>
            </div>
            <label>
              <span>Availability</span>
              <select name="type">
                <option>Made to order</option>
                <option>Ready to collect</option>
              </select>
            </label>
            <label>
              <span>Design Photos (optional, multiple allowed)</span>
              <input type="file" accept="image/*" multiple onChange={handleNewDesignPhoto} />
            </label>
            <label>
              <span>Or Photo URL (optional)</span>
              <input name="imageUrl" type="url" placeholder="https://..." />
            </label>
            {designImagesPreview.length > 0 && (
              <div className="adm-photo-preview-row">
                {designImagesPreview.map((src, index) => (
                  <div className="adm-photo-preview" key={index}>
                    <img src={src} alt={`Design preview ${index + 1}`} />
                  </div>
                ))}
              </div>
            )}
            <div className="adm-modal-actions">
              <button type="button" className="adm-btn-secondary" onClick={() => { setDesignImagesPreview([]); setDesignModalOpen(false); }}>Cancel</button>
              <button type="submit" className="adm-btn-primary">Add Design</button>
            </div>
          </form>
        </div>
      )}

      {notice && <div className="adm-toast" role="status">{notice}</div>}
    </div>
  );
}
