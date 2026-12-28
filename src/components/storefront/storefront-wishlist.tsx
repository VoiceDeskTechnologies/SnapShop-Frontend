'use client';

import { useRef, useState, useSyncExternalStore } from 'react';
import { Heart, X } from 'lucide-react';
import { useStorefrontOverlay } from './use-storefront-overlay';

type SavedProduct = { id: string; title: string; href: string };
const eventName = 'snapshop-wishlist-update';
const empty = '[]';

function subscribe(update: () => void) {
  window.addEventListener('storage', update);
  window.addEventListener(eventName, update);
  return () => {
    window.removeEventListener('storage', update);
    window.removeEventListener(eventName, update);
  };
}

function useWishlist(base: string, preview: boolean) {
  const key = 'snapshop-wishlist:' + (preview ? 'preview:' : '') + base;
  const raw = useSyncExternalStore(subscribe, () => {
    try { return localStorage.getItem(key) ?? empty; } catch { return empty; }
  }, () => empty);
  let products: SavedProduct[] = [];
  try {
    const data: unknown = JSON.parse(raw);
    if (Array.isArray(data)) products = data.filter(item => item && typeof item.title === 'string'
      && typeof item.id === 'string' && typeof item.href === 'string' && item.href.startsWith(base + '/products/'));
  } catch { /* An invalid browser value is treated as empty. */ }
  function toggle(product: SavedProduct) {
    const next = products.some(item => item.id === product.id) ? products.filter(item => item.id !== product.id) : [...products, product].slice(-100);
    try { localStorage.setItem(key, JSON.stringify(next)); window.dispatchEvent(new Event(eventName)); } catch { /* Browser storage is optional. */ }
  }
  return { products, toggle };
}

export function WishlistProductButton({ base, preview, product, label }: { base: string; preview: boolean; product: SavedProduct; label: string }) {
  const wishlist = useWishlist(base, preview);
  const saved = wishlist.products.some(item => item.id === product.id);
  const name = saved ? 'Remove from wishlist' : label;
  return <button className="mt-1 inline-flex items-center gap-1 rounded border border-current px-2 py-1 text-xs" type="button" aria-pressed={saved} aria-label={name + ' ' + product.title} onClick={() => wishlist.toggle(product)}>
    <Heart size={14} fill={saved ? 'currentColor' : 'none'}/>{name}
  </button>;
}

export function WishlistLauncher({ base, preview = false }: { base: string; preview?: boolean }) {
  const wishlist = useWishlist(base, preview);
  const [open, setOpen] = useState(false);
  const launcher = useRef<HTMLElement>(null);
  useStorefrontOverlay(launcher, open);
  return <aside ref={launcher} className="fixed right-4 bottom-4 z-30 text-gray-900" aria-label="Wishlist">
    {open && <section aria-label="Saved products" className="mb-2 max-h-[min(60dvh,calc(100dvh-var(--storefront-header-bottom,0px)-4rem))] w-64 overflow-auto overscroll-contain rounded-lg border border-gray-200 bg-white p-3 shadow-xl">
      <button type="button" aria-label="Close wishlist" className="float-right p-1" onClick={() => setOpen(false)}><X size={16}/></button>
      <h2 className="mb-2 text-sm font-semibold">Saved products</h2>
      {wishlist.products.length ? <ul className="space-y-2">{wishlist.products.map(product => <li key={product.id} className="flex items-center justify-between gap-2 text-xs">
        <a href={product.href} className="underline">{product.title}</a>
        <button type="button" className="p-1" aria-label={'Remove ' + product.title} onClick={() => wishlist.toggle(product)}><X size={14}/></button>
      </li>)}</ul> : <p className="text-xs text-gray-600">Your wishlist is empty.</p>}
    </section>}
    <button type="button" aria-expanded={open} onClick={() => setOpen(value => !value)} className="ml-auto flex items-center gap-1.5 rounded-full border border-gray-200 bg-white px-3 py-2 text-sm shadow">
      <Heart size={16}/>Wishlist{wishlist.products.length > 0 && ' (' + wishlist.products.length + ')'}
    </button>
  </aside>;
}
