'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';

export default function CookieNotice() {
  const [visible, setVisible] = useState(false);
  const [preferencesOpen, setPreferencesOpen] = useState(false);
  const [analytics, setAnalytics] = useState(false);
  const [storageError, setStorageError] = useState('');

  useEffect(() => {
    try {
      setVisible(localStorage.getItem('boutique-cookie-choice') !== 'accepted');
      setAnalytics(localStorage.getItem('boutique-cookie-analytics') === 'accepted');
    } catch {
      setVisible(true);
      setStorageError('Your browser could not load saved cookie preferences.');
    }
  }, []);

  function save() {
    try {
      localStorage.setItem('boutique-cookie-choice', 'accepted');
      localStorage.setItem('boutique-cookie-analytics', analytics ? 'accepted' : 'rejected');
    } catch {
      setStorageError('Your browser could not save this preference. Essential storage may not persist.');
      return;
    }
    setVisible(false);
    setPreferencesOpen(false);
  }

  return <>
    {visible && <aside className="cookie-notice" aria-label="Cookie notice"><p>We use essential cookies to keep your bag and preferences available. <Link href="/privacy">Privacy details</Link></p><button type="button" onClick={() => setPreferencesOpen(true)}>Preferences</button><button type="button" className="cookie-accept" onClick={save}>Accept</button></aside>}
    {preferencesOpen && <div className="modal-backdrop" role="dialog" aria-modal="true" aria-label="Cookie preferences"><div className="modal small-modal"><button type="button" className="modal-close" aria-label="Close cookie preferences" onClick={() => setPreferencesOpen(false)}>×</button><p className="eyebrow">Your privacy</p><h2>Cookie preferences</h2><div className="cookie-setting"><span><strong>Essential</strong><small>Required for the bag and site preferences.</small></span><input type="checkbox" checked disabled aria-label="Essential cookies always active"/></div><label className="cookie-setting"><span><strong>Analytics</strong><small>Helps us understand how the collection is explored.</small></span><input type="checkbox" checked={analytics} onChange={event => setAnalytics(event.target.checked)} aria-label="Allow analytics cookies"/></label>{storageError&&<p className="form-error" role="alert">{storageError}</p>}<button type="button" className="button button-dark" onClick={save}>Save preferences</button></div></div>}
  </>;
}
