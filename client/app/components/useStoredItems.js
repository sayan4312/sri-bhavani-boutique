'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { catalogProducts } from '../catalogData';

export const BAG_KEY = 'boutique-bag';
export const WISHLIST_KEY = 'boutique-wishlist';
export const CATALOG_KEY = 'sb-admin-designs';

export default function useStoredItems(key) {
  const [items, setItems] = useState([]);
  const itemsRef = useRef([]);
  const source = useRef({});

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(key) || '[]');
      if (Array.isArray(saved)) {
        itemsRef.current = saved;
        setItems(saved);
      }
    } catch {
      itemsRef.current = [];
      setItems([]);
    }

    const sync = event => {
      if (event.detail?.key !== key || event.detail.source === source.current) return;
      itemsRef.current = event.detail.items;
      setItems(event.detail.items);
    };
    const syncAcrossTabs = event => {
      if (event.key !== key) return;
      try {
        const saved = JSON.parse(event.newValue || '[]');
        if (Array.isArray(saved)) {
          itemsRef.current = saved;
          setItems(saved);
        }
      } catch {
        itemsRef.current = [];
        setItems([]);
      }
    };

    window.addEventListener('boutique-storage', sync);
    window.addEventListener('storage', syncAcrossTabs);
    return () => {
      window.removeEventListener('boutique-storage', sync);
      window.removeEventListener('storage', syncAcrossTabs);
    };
  }, [key]);

  const updateItems = useCallback(next => {
    const updated = typeof next === 'function' ? next(itemsRef.current) : next;
    if (!Array.isArray(updated)) return;
    itemsRef.current = updated;
    setItems(updated);
    try {
      localStorage.setItem(key, JSON.stringify(updated));
    } catch {
      // The in-memory state remains available if browser storage is disabled.
    }
    window.dispatchEvent(new CustomEvent('boutique-storage', {
      detail: { key, items: updated, source: source.current }
    }));
  }, [key]);

  return [items, updateItems];
}

export function useCatalogDesigns() {
  const [designs, setDesigns] = useState(catalogProducts);
  const designsRef = useRef(catalogProducts);
  const source = useRef({});

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(CATALOG_KEY) || 'null');
      if (Array.isArray(saved) && saved.length) {
        designsRef.current = saved;
        setDesigns(saved);
      }
    } catch {
      designsRef.current = catalogProducts;
      setDesigns(catalogProducts);
    }

    const sync = event => {
      if (event.detail?.key !== CATALOG_KEY || event.detail.source === source.current) return;
      designsRef.current = event.detail.items;
      setDesigns(event.detail.items);
    };
    const syncAcrossTabs = event => {
      if (event.key !== CATALOG_KEY) return;
      try {
        const saved = JSON.parse(event.newValue || 'null');
        const next = Array.isArray(saved) && saved.length ? saved : catalogProducts;
        designsRef.current = next;
        setDesigns(next);
      } catch {
        designsRef.current = catalogProducts;
        setDesigns(catalogProducts);
      }
    };

    window.addEventListener('boutique-storage', sync);
    window.addEventListener('storage', syncAcrossTabs);
    return () => {
      window.removeEventListener('boutique-storage', sync);
      window.removeEventListener('storage', syncAcrossTabs);
    };
  }, []);

  const updateDesigns = useCallback(next => {
    const updated = typeof next === 'function' ? next(designsRef.current) : next;
    if (!Array.isArray(updated)) return;
    designsRef.current = updated;
    setDesigns(updated);
    try {
      localStorage.setItem(CATALOG_KEY, JSON.stringify(updated));
    } catch {
      // Keep in-memory state if storage quota is reached.
    }
    window.dispatchEvent(new CustomEvent('boutique-storage', {
      detail: { key: CATALOG_KEY, items: updated, source: source.current }
    }));
  }, []);

  return [designs, updateDesigns];
}
