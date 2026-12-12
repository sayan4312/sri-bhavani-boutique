'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { collectionRoutes } from '../catalogData';
import { pickupLocationLabel, storeSettings } from '../storeSettings';
import { useCatalogDesigns } from './useStoredItems';

const navItems = [
  { id: 'overview', label: 'Overview', href: '/admin' },
  { id: 'orders', label: 'Pickup Orders', href: '/admin/orders' },
  { id: 'designs', label: 'Design Catalogue', href: '/admin/designs' },
  { id: 'settings', label: 'Boutique Details', href: '/admin/settings' }
];

const initialOrders = [
  {
    id: 'SB-2041',
    client: 'Lakshmi Narayana',
    phone: 'Provided in store',
    design: 'Bridal Maggam Blouse',
    notes: 'Maroon silk · elbow sleeve · pearl border',
    date: 'Today',
    status: 'In progress'
  },
  {
    id: 'SB-2040',
    client: 'Divya Reddy',
    phone: 'Provided in store',
    design: 'Kids Pattu Lehenga',
    notes: '5–7 years · magenta & gold zari',
    date: 'Yesterday',
    status: 'Ready for pickup'
  },
  {
    id: 'SB-2039',
    client: 'Sravani Kulkarni',
    phone: 'Provided in store',
    design: 'Custom Peacock Blouse',
    notes: 'Emerald silk · deep back with tassels',
    date: '3 days ago',
    status: 'Collected'
  }
];

const orderStatuses = ['New request', 'In progress', 'Ready for pickup', 'Collected'];

const statusTone = status => {
  if (status === 'Ready for pickup') return 'ready';
  if (status === 'Collected') return 'done';
  if (status === 'In progress') return 'progress';
  return 'new';
};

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
  const [designImagePreview, setDesignImagePreview] = useState('');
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
      // Keep default sample state when localStorage is unavailable.
    }
  }, []);

  function flash(message) {
    setNotice(message);
    window.setTimeout(() => setNotice(''), 3000);
  }

  function updateOrderStatus(orderId, nextStatus) {
    setOrders(current => {
      const next = current.map(order => order.id === orderId ? { ...order, status: nextStatus } : order);
      try { localStorage.setItem('sb-admin-orders', JSON.stringify(next)); } catch {}
      return next;
    });
    flash(`Order ${orderId} marked as "${nextStatus}".`);
  }

  function addOrder(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const nextOrder = {
      id: `SB-${Math.floor(2042 + Math.random() * 800)}`,
      client: String(values.client || '').trim(),
      phone: String(values.phone || '').trim() || 'In-store enquiry',
      design: String(values.design || '').trim(),
      notes: String(values.notes || '').trim() || 'Custom measurements in store',
      date: 'Just now',
      status: 'New request'
    };
    setOrders(current => {
      const next = [nextOrder, ...current];
      try { localStorage.setItem('sb-admin-orders', JSON.stringify(next)); } catch {}
      return next;
    });
    setOrderModalOpen(false);
    flash(`Added pickup order ${nextOrder.id}.`);
  }

  function handleDesignPhoto(event) {
    const file = event.currentTarget.files?.[0];
    if (!file) return;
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
        setDesignImagePreview(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  function addDesign(event) {
    event.preventDefault();
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const name = String(values.name || '').trim();
    const slug = `${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;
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
      image: designImagePreview || String(values.imageUrl || '').trim() || '',
      price: null
    };
    setDesigns(current => [nextDesign, ...current]);
    setDesignImagePreview('');
    setDesignModalOpen(false);
    flash(`"${name}" added to catalogue.`);
  }

  function removeDesign(slug, name) {
    setDesigns(current => current.filter(item => item.slug !== slug));
    flash(`Removed "${name}" from catalogue.`);
  }

  function saveBoutiqueSettings(event) {
    event.preventDefault();
    flash('Boutique details updated for this preview. Update storeSettings.js to publish permanently.');
  }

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

  const collections = Object.values(collectionRoutes).filter(name => name !== 'New Arrivals');

  const pageMeta = {
    overview: {
      title: 'Boutique Overview',
      subtitle: 'Custom bridal work, design catalogue, and Ram Nagar pickup orders.'
    },
    orders: {
      title: 'Pickup Orders',
      subtitle: 'Track custom blouse requests, tailoring progress, and in-store collection.'
    },
    designs: {
      title: 'Design Catalogue',
      subtitle: 'Browse and organize made-to-order designs across your five collections.'
    },
    settings: {
      title: 'Boutique Details',
      subtitle: 'Store address, contact confirmation status, and pickup policies.'
    }
  }[activeTab];

  return (
    <div className="sb-admin">
      <aside className={`sb-admin-sidebar ${sidebarOpen ? 'is-open' : ''}`}>
        <div className="sb-admin-brand">
          <Link href="/" className="sb-admin-wordmark">
            <span>Sri Bhavani</span>
            <small>Designer Boutique</small>
          </Link>
        </div>

        <p className="sb-admin-nav-label">Workspace</p>
        <nav aria-label="Admin navigation">
          {navItems.map(item => (
            <Link
              key={item.id}
              href={item.href}
              className={activeTab === item.id ? 'is-active' : ''}
              onClick={() => setSidebarOpen(false)}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="sb-admin-sidebar-footer">
          <p>{pickupLocationLabel}</p>
          <Link href="/">← View storefront</Link>
          <Link href="/admin/login">Sign out</Link>
        </div>
      </aside>

      {sidebarOpen && (
        <button
          type="button"
          className="sb-admin-scrim"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="sb-admin-main">
        <header className="sb-admin-topbar">
          <button
            type="button"
            className="sb-admin-menu-btn"
            aria-label="Open menu"
            onClick={() => setSidebarOpen(true)}
          >
            ☰
          </button>

          <label className="sb-admin-search">
            <span className="sr-only">Search orders or designs</span>
            <input
              type="search"
              value={search}
              onChange={event => setSearch(event.target.value)}
              placeholder={activeTab === 'designs' ? 'Search designs, work type, fabric...' : 'Search pickup orders, clients, notes...'}
            />
          </label>

          <div className="sb-admin-top-actions">
            <Link href="/" className="sb-admin-ghost-btn">Storefront</Link>
            <button type="button" className="sb-admin-primary-btn" onClick={() => setOrderModalOpen(true)}>
              + New order
            </button>
          </div>
        </header>

        <main className="sb-admin-content">
          <header className="sb-admin-header">
            <div>
              <p className="sb-admin-eyebrow">Sri Bhavani Workspace</p>
              <h1>{pageMeta.title}</h1>
              <p className="sb-admin-subtitle">{pageMeta.subtitle}</p>
            </div>
            {activeTab === 'designs' && (
              <button type="button" className="sb-admin-primary-btn" onClick={() => setDesignModalOpen(true)}>
                + Add design
              </button>
            )}
          </header>

          {activeTab === 'overview' && (
            <>
              <section className="sb-admin-stats" aria-label="Boutique summary">
                <article className="sb-admin-stat">
                  <span>Active custom work</span>
                  <strong>{counts.active}</strong>
                  <small>New &amp; in progress</small>
                </article>
                <article className="sb-admin-stat">
                  <span>Ready for pickup</span>
                  <strong>{counts.ready}</strong>
                  <small>Awaiting client collection</small>
                </article>
                <article className="sb-admin-stat">
                  <span>Collected orders</span>
                  <strong>{counts.collected}</strong>
                  <small>Completed in store</small>
                </article>
                <article className="sb-admin-stat">
                  <span>Catalogue designs</span>
                  <strong>{counts.totalDesigns}</strong>
                  <small>Across {collections.length} collections</small>
                </article>
              </section>

              <div className="sb-admin-grid">
                <section className="sb-admin-panel">
                  <div className="sb-admin-panel-head">
                    <div>
                      <h2>Recent Pickup Orders</h2>
                      <p>Update status as embroidery &amp; tailoring progress</p>
                    </div>
                    <Link href="/admin/orders" className="sb-admin-link">All orders →</Link>
                  </div>

                  <div className="sb-admin-list">
                    {orders.slice(0, 4).map(order => (
                      <article className="sb-admin-order-row" key={order.id}>
                        <div className="sb-admin-order-meta">
                          <strong>{order.id} · {order.client}</strong>
                          <span>{order.design} — {order.notes}</span>
                        </div>
                        <select
                          aria-label={`Status for ${order.id}`}
                          className={`sb-status-select is-${statusTone(order.status)}`}
                          value={order.status}
                          onChange={event => updateOrderStatus(order.id, event.target.value)}
                        >
                          {orderStatuses.map(status => <option key={status} value={status}>{status}</option>)}
                        </select>
                      </article>
                    ))}
                  </div>
                </section>

                <section className="sb-admin-panel">
                  <div className="sb-admin-panel-head">
                    <div>
                      <h2>Collections</h2>
                      <p>Live storefront distribution</p>
                    </div>
                    <Link href="/admin/designs" className="sb-admin-link">Manage →</Link>
                  </div>

                  <div className="sb-admin-collection-summary">
                    {collections.map(name => {
                      const count = designs.filter(item => item.category === name).length;
                      return (
                        <div className="sb-collection-row" key={name}>
                          <span>{name}</span>
                          <strong>{count} designs</strong>
                        </div>
                      );
                    })}
                  </div>

                  <div className="sb-admin-callout">
                    <strong>Launch status</strong>
                    <p>
                      Address confirmed: {storeSettings.address.confirmed ? 'Yes' : 'Pending'} ·
                      Phone confirmed: {storeSettings.phone.confirmed ? 'Yes' : 'Pending'}
                    </p>
                    <Link href="/admin/settings" className="sb-admin-link">Review boutique details →</Link>
                  </div>
                </section>
              </div>
            </>
          )}

          {activeTab === 'orders' && (
            <section className="sb-admin-panel">
              <div className="sb-admin-tabs" role="tablist" aria-label="Filter orders by status">
                {['All', ...orderStatuses].map(tab => (
                  <button
                    key={tab}
                    type="button"
                    role="tab"
                    aria-selected={orderFilter === tab}
                    className={orderFilter === tab ? 'is-active' : ''}
                    onClick={() => setOrderFilter(tab)}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              <div className="sb-admin-table-wrap">
                <table className="sb-admin-table">
                  <thead>
                    <tr>
                      <th>Order</th>
                      <th>Client</th>
                      <th>Design &amp; Notes</th>
                      <th>Contact</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredOrders.length ? filteredOrders.map(order => (
                      <tr key={order.id}>
                        <td><strong>{order.id}</strong><small>{order.date}</small></td>
                        <td>{order.client}</td>
                        <td><strong>{order.design}</strong><small>{order.notes}</small></td>
                        <td>{order.phone}</td>
                        <td>
                          <select
                            aria-label={`Status for ${order.id}`}
                            className={`sb-status-select is-${statusTone(order.status)}`}
                            value={order.status}
                            onChange={event => updateOrderStatus(order.id, event.target.value)}
                          >
                            {orderStatuses.map(status => <option key={status} value={status}>{status}</option>)}
                          </select>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan={5} className="sb-admin-empty">No pickup orders match this filter.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'designs' && (
            <section className="sb-admin-panel">
              <div className="sb-admin-tabs" role="tablist" aria-label="Filter designs by collection">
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

              <div className="sb-admin-table-wrap">
                <table className="sb-admin-table">
                  <thead>
                    <tr>
                      <th>Photo</th>
                      <th>Design</th>
                      <th>Collection</th>
                      <th>Work</th>
                      <th>Fabric &amp; Color</th>
                      <th>Order Type</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredDesigns.length ? filteredDesigns.map(item => (
                      <tr key={item.slug}>
                        <td>
                          <div className="sb-admin-thumb">
                            {item.image ? <img src={item.image} alt={item.name} /> : <span>—</span>}
                          </div>
                        </td>
                        <td>
                          <Link href={`/products/${item.slug}`} className="sb-admin-item-link">{item.name}</Link>
                        </td>
                        <td>{item.category}</td>
                        <td>{item.workType}</td>
                        <td>{item.fabric} · {item.color}</td>
                        <td><span className="sb-pill">{item.type}</span></td>
                        <td>
                          <button
                            type="button"
                            className="sb-admin-text-btn"
                            onClick={() => removeDesign(item.slug, item.name)}
                          >
                            Remove
                          </button>
                        </td>
                      </tr>
                    )) : (
                      <tr><td colSpan={6} className="sb-admin-empty">No designs match your search.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {activeTab === 'settings' && (
            <section className="sb-admin-panel sb-settings-panel">
              <form className="sb-admin-form" onSubmit={saveBoutiqueSettings}>
                <div className="sb-form-grid">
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
                  <span>Street Address</span>
                  <input
                    value={boutiqueForm.street}
                    onChange={e => setBoutiqueForm(f => ({ ...f, street: e.target.value }))}
                  />
                </label>

                <div className="sb-form-grid">
                  <label>
                    <span>Area &amp; City</span>
                    <input
                      value={boutiqueForm.area}
                      onChange={e => setBoutiqueForm(f => ({ ...f, area: e.target.value }))}
                    />
                  </label>
                  <label>
                    <span>Phone / WhatsApp ({storeSettings.phone.confirmed ? 'Confirmed' : 'Unconfirmed'})</span>
                    <input
                      value={boutiqueForm.phone}
                      placeholder="Add verified store phone"
                      onChange={e => setBoutiqueForm(f => ({ ...f, phone: e.target.value }))}
                    />
                  </label>
                </div>

                <label>
                  <span>Opening Hours ({storeSettings.openingHours.confirmed ? 'Confirmed' : 'Unconfirmed'})</span>
                  <input
                    value={boutiqueForm.hours}
                    onChange={e => setBoutiqueForm(f => ({ ...f, hours: e.target.value }))}
                  />
                </label>

                <p className="sb-admin-note">
                  Note: Pickup-only mode is active. Live storefront contact details remain hidden until confirmed in <code>client/app/storeSettings.js</code>.
                </p>

                <div className="sb-form-actions">
                  <button type="submit" className="sb-admin-primary-btn">Save preview</button>
                  <Link href="/stores" className="sb-admin-ghost-btn">View Store Pickup Page</Link>
                </div>
              </form>
            </section>
          )}
        </main>
      </div>

      {orderModalOpen && (
        <div className="sb-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="new-order-title">
          <form className="sb-modal" onSubmit={addOrder}>
            <div className="sb-modal-head">
              <h2 id="new-order-title">New Pickup Order</h2>
              <button type="button" onClick={() => setOrderModalOpen(false)} aria-label="Close">×</button>
            </div>
            <label><span>Client Name</span><input name="client" required autoFocus /></label>
            <label><span>Phone (optional)</span><input name="phone" type="tel" /></label>
            <label><span>Design</span><input name="design" placeholder="e.g. Bridal Maggam Blouse" required /></label>
            <label><span>Measurement &amp; Embroidery Notes</span><textarea name="notes" rows={3} placeholder="Color, sleeve length, pickup date..." /></label>
            <div className="sb-modal-actions">
              <button type="button" className="sb-admin-ghost-btn" onClick={() => setOrderModalOpen(false)}>Cancel</button>
              <button type="submit" className="sb-admin-primary-btn">Save Order</button>
            </div>
          </form>
        </div>
      )}

      {designModalOpen && (
        <div className="sb-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="new-design-title">
          <form className="sb-modal" onSubmit={addDesign}>
            <div className="sb-modal-head">
              <h2 id="new-design-title">Add Catalogue Design</h2>
              <button type="button" onClick={() => setDesignModalOpen(false)} aria-label="Close">×</button>
            </div>
            <label><span>Design Name</span><input name="name" placeholder="e.g. Bridal Zardosi Blouse" required autoFocus /></label>
            <div className="sb-form-grid">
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
            <div className="sb-form-grid">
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
              <span>Design Photo (optional)</span>
              <input type="file" accept="image/*" onChange={handleDesignPhoto} />
            </label>
            <label>
              <span>Or Photo URL (optional)</span>
              <input name="imageUrl" type="url" placeholder="https://..." />
            </label>
            {designImagePreview && (
              <div className="sb-modal-photo-preview">
                <img src={designImagePreview} alt="Design preview" />
              </div>
            )}
            <div className="sb-modal-actions">
              <button type="button" className="sb-admin-ghost-btn" onClick={() => { setDesignImagePreview(''); setDesignModalOpen(false); }}>Cancel</button>
              <button type="submit" className="sb-admin-primary-btn">Add Design</button>
            </div>
          </form>
        </div>
      )}

      {notice && <div className="sb-admin-toast" role="status">{notice}</div>}
    </div>
  );
}
