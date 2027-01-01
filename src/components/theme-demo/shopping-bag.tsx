'use client';

import Link from 'next/link';
import { Minus, Plus, Trash2, X } from 'lucide-react';
import { PlatformIcon, ShoppingBagCountIcon } from '@/components/icons/icon-system';
import { useStorefrontOverlay } from '@/components/storefront/use-storefront-overlay';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from 'react';
import { formatMoney } from '../../lib/format';
import { cartNoteKey, readCartNote, defaultStorefrontCartSettings, type StorefrontCartSettings } from '../../lib/storefront-cart';
import { usePathname } from 'next/navigation';
import { create } from 'zustand';

export interface BagProduct { id: string; title: string; vendor?: string | null; variantTitle?: string; priceCents: number | null; href: string; available?: number; legacy?: boolean }
type Quantities = Record<string, number>;
type ServerCartItem = { variantId: string; quantity: number } | { productHandle: string; quantity: number };
interface BagContextValue {
  quantities: Quantities | null; products: BagProduct[]; currency: string; storeSlug: string;
  settings: StorefrontCartSettings; open: boolean; setOpen: (open: boolean) => void;
  previewViewport?: 'desktop' | 'tablet' | 'mobile';
  update: (id: string, delta: number, afterSave?: () => void) => void; clear: () => void; message: string | null;
}

const BagContext = createContext<BagContextValue | null>(null);
const EMPTY = '{}';
const UNAVAILABLE = 'storage-unavailable';
const eventName = 'snapshop-bag-changed';

type BagDrawerState = { openByStore: Record<string, boolean>; setOpen: (storeSlug: string, open: boolean) => void };
const useBagDrawerStore = create<BagDrawerState>((set) => ({
  openByStore: {},
  setOpen: (storeSlug, open) => set((state) => ({ openByStore: { ...state.openByStore, [storeSlug]: open } })),
}));

function analyticsSessionId(slug: string) {
  const key = `snapshop-analytics-session:${slug}`;
  try {
    const existing = window.sessionStorage.getItem(key);
    if (existing && /^[0-9a-f-]{36}$/i.test(existing)) return existing;
    const id = crypto.randomUUID(); window.sessionStorage.setItem(key, id); return id;
  } catch { return crypto.randomUUID(); }
}

export function trackStorefrontEvent(slug: string, type: 'page_view' | 'product_view' | 'add_to_cart' | 'checkout_started' | 'order_placed', properties: Record<string, unknown> = {}) {
  if (typeof window === 'undefined') return;
  const sessionId = analyticsSessionId(slug);
  void fetch(`/shop/${encodeURIComponent(slug)}/analytics/events`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ sessionId, type, properties }), keepalive: true }).catch(() => {});
}

function StorefrontAnalyticsTracker({ slug }: { slug: string }) {
  const pathname = usePathname();
  useEffect(() => {
    const prefix = `/shop/${slug}`;
    const path = (pathname.startsWith(prefix) ? pathname.slice(prefix.length) : pathname) || '/';
    const safePath = path.replace(/[^a-zA-Z0-9/_-]/g, '').slice(0, 240) || '/';
    let referrer: string | undefined;
    try { if (document.referrer) { const url = new URL(document.referrer); referrer = `${url.origin}${url.pathname}`.slice(0, 240); } } catch { /* Ignore invalid referrer values. */ }
    const properties = { path: safePath, referrer, title: document.title.slice(0, 120) };
    trackStorefrontEvent(slug, 'page_view', properties);
    if (/^\/products\/[a-z0-9-]+$/.test(safePath)) trackStorefrontEvent(slug, 'product_view', { ...properties, productHandle: safePath.split('/')[2] });
    if (safePath === '/checkout') trackStorefrontEvent(slug, 'checkout_started', properties);
  }, [pathname, slug]);
  return null;
}

function readQuantities(raw: string): Quantities | null {
  if (raw === UNAVAILABLE) return null;
  try {
    const data: unknown = JSON.parse(raw);
    if (!data || typeof data !== 'object' || Array.isArray(data)) return null;
    const entries = Object.entries(data);
    if (entries.length > 100 || entries.some(([id, quantity]) => id.length > 160 || !/^[a-z0-9]+(?:-[a-z0-9]+)*(?:::[a-f0-9-]{36})?$/.test(id)
      || typeof quantity !== 'number' || !Number.isInteger(quantity) || quantity < 1 || quantity > 99)) return null;
    return Object.fromEntries(entries);
  } catch { return null; }
}

export function ShoppingBagProvider({ storeSlug, products, currency, settings = defaultStorefrontCartSettings, themeClass = '', previewViewport, children }: {
  storeSlug: string; products: BagProduct[]; currency: string; settings?: StorefrontCartSettings; themeClass?: string; previewViewport?: 'desktop' | 'tablet' | 'mobile'; children: ReactNode;
}) {
  const key = previewViewport ? `snapshop-preview-bag:${storeSlug}` : `snapshop-bag:${storeSlug}`;
  const subscribe = useCallback((notify: () => void) => {
    window.addEventListener('storage', notify); window.addEventListener(eventName, notify);
    return () => { window.removeEventListener('storage', notify); window.removeEventListener(eventName, notify); };
  }, []);
  const snapshot = useCallback(() => { try { return window.localStorage.getItem(key) ?? EMPTY; } catch { return UNAVAILABLE; } }, [key]);
  const raw = useSyncExternalStore(subscribe, snapshot, () => EMPTY);
  const quantities = useMemo(() => readQuantities(raw), [raw]);
  const changedBeforeSync = useRef(false);
  const open = useBagDrawerStore((state) => state.openByStore[storeSlug] ?? false);
  const setOpen = useCallback((next: boolean) => useBagDrawerStore.getState().setOpen(storeSlug, next), [storeSlug]);
  const [message, setMessage] = useState<string | null>(null);

  const serverCartUrl = `/api/storefront/${encodeURIComponent(storeSlug)}/cart`;
  const serverCartEnabled = !previewViewport && !storeSlug.startsWith('theme-preview-');
  const pendingSync = useRef<Promise<void> | null>(null);
  const serverItems = useCallback((next: Quantities) => {
    return Object.entries(next).flatMap<ServerCartItem>(([id, quantity]) => {
      const variantId = id.match(/::([0-9a-f-]{36})$/i)?.[1];
      if (variantId) return [{ variantId, quantity }];
      return /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(id) ? [{ productHandle: id, quantity }] : [];
    });
  }, []);
  const syncServer = useCallback((next: Quantities) => {
    if (!serverCartEnabled) return;
    // Wait for the initial session cookie and preserve order across rapid quantity changes.
    pendingSync.current = (pendingSync.current ?? Promise.resolve()).then(async () => {
      const response = await fetch(serverCartUrl, { method: 'PUT', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ items: serverItems(next) }), credentials: 'same-origin' });
      if (!response.ok) throw Error('Cart sync failed');
    }).catch(() => setMessage('Your bag is saved on this device. We could not sync it with the store.'));
  }, [serverCartEnabled, serverCartUrl, serverItems]);
  useEffect(() => {
    if (!serverCartEnabled) return;
    let cancelled = false;
    pendingSync.current = fetch(serverCartUrl, { credentials: 'same-origin', cache: 'no-store' }).then(async (response) => {
      if (!response.ok) return;
      const result = await response.json() as { quantities?: unknown };
      if (cancelled || changedBeforeSync.current || !result.quantities || typeof result.quantities !== 'object' || Array.isArray(result.quantities)) return;
      const current = readQuantities(snapshot());
      const server = result.quantities as Quantities;
      if (Object.keys(server).length === 0 && current && Object.keys(current).length > 0) {
        syncServer(current);
        return;
      }
      try { window.localStorage.setItem(key, JSON.stringify(server)); window.dispatchEvent(new Event(eventName)); } catch { /* Keep the browser copy when local storage is unavailable. */ }
    }).catch(() => {});
    return () => { cancelled = true; };
  }, [key, serverCartEnabled, serverCartUrl, snapshot, syncServer]);

  function write(next: Quantities) {
    try { window.localStorage.setItem(key, JSON.stringify(next)); window.dispatchEvent(new Event(eventName)); changedBeforeSync.current = true; syncServer(next); setMessage(null); return true; }
    catch { setMessage('Your browser could not save the shopping bag. Check your storage settings.'); setOpen(true); return false; }
  }
  function update(id: string, delta: number, afterSave?: () => void) {
    if (!quantities) { setMessage('The saved bag is unavailable. Check browser storage settings or clear the bag.'); setOpen(true); return; }
    const product = products.find((item) => item.id === id);
    if (delta > 0 && (!product || product.priceCents === null || (product.available ?? 999) <= 0)) { setMessage('This product or variant is unavailable.'); setOpen(true); return; }
    if (delta > 0 && !Object.hasOwn(quantities, id) && Object.keys(quantities).length >= 100) { setMessage('The bag can hold up to 100 different products.'); setOpen(true); return; }
    const next = { ...quantities };
    const amount = Math.min(99, product?.available ?? 99, (Object.hasOwn(next, id) ? next[id] ?? 0 : 0) + delta);
    if (amount <= 0) delete next[id]; else next[id] = amount;
    if (write(next) && delta > 0) {
      const handle = product?.href.split('/products/')[1]?.split(/[?#]/)[0];
      if (serverCartEnabled) trackStorefrontEvent(storeSlug, 'add_to_cart', { productHandle: handle?.replace(/[^a-z0-9-]/g, '').slice(0, 120), quantity: amount });
      if (afterSave) void (pendingSync.current ?? Promise.resolve()).then(afterSave);
      else if (settings.autoOpenAfterAdd) setOpen(true);
    }
  }
  function clear() { if (write({})) { try { sessionStorage.removeItem(cartNoteKey(storeSlug, Boolean(previewViewport))); } catch {} setOpen(false); } }

  const value = { quantities, products, currency, storeSlug, settings, open, setOpen, update, clear, message, previewViewport };
  return <BagContext.Provider value={value}>{serverCartEnabled && <StorefrontAnalyticsTracker slug={storeSlug}/>}{themeClass ? <div className={themeClass}>{children}</div> : children}<CartSurface themeClass={themeClass} /></BagContext.Provider>;
}

export function useShoppingBag() { return useContext(BagContext); }

function CartNote({ bag }: { bag: BagContextValue }) {
  const [value, setValue] = useState(() => readCartNote(bag.storeSlug, Boolean(bag.previewViewport)));
  return <label className="my-3 block text-sm">Order note<textarea value={value} maxLength={500} rows={2} className="mt-1 block w-full rounded border border-gray-300 bg-white p-2 text-gray-900" onChange={event => {
    setValue(event.target.value);
    try { sessionStorage.setItem(cartNoteKey(bag.storeSlug, Boolean(bag.previewViewport)), event.target.value); } catch { /* Storage is optional. */ }
  }}/></label>;
}

function CartContents({ bag }: { bag: BagContextValue }) {
  const entries = Object.entries(bag.quantities ?? {});
  const count = entries.reduce((sum, [, quantity]) => sum + quantity, 0);
  const subtotal = entries.reduce((sum, [id, quantity]) => sum + (bag.products.find((item) => item.id === id)?.priceCents ?? 0) * quantity, 0);
  const threshold = bag.settings.showFreeShippingProgress ? bag.settings.freeShippingThresholdCents ?? 0 : 0;
  const suggested = bag.products.filter((product) => !product.legacy && !Object.hasOwn(bag.quantities ?? {}, product.id)).slice(0, 3);
  return <>
    {bag.message && <p role="alert" className="snap-cart-alert">{bag.message}</p>}
    {!bag.quantities && <p role="alert" className="snap-cart-alert">The saved bag is unavailable or invalid.</p>}
    {bag.quantities && entries.length === 0 && <p className="snap-cart-empty">Your bag is empty.</p>}
    {entries.length > 0 && <ul className="snap-cart-items">{entries.map(([id, quantity]) => {
      const product = bag.products.find((item) => item.id === id); const name = product?.title ?? id;
      return <li key={id}>
      {product ? <Link href={product.href} className="snap-cart-product">{name}{product.variantTitle && product.variantTitle !== 'Default' ? <small className="block opacity-70">{product.variantTitle}</small> : null}{bag.settings.showVendor && product.vendor && <small className="block opacity-70">{product.vendor}</small>}</Link> : <span>{name} (unavailable)</span>}
        <span>{product?.priceCents == null ? 'Price unavailable' : formatMoney(product.priceCents, bag.currency)}</span>
        {bag.settings.showQuantityControls ? <div className="snap-cart-qty"><button type="button" aria-label={`Remove one ${name}`} onClick={() => bag.update(id, -1)}><PlatformIcon glyph={Minus} size={15} /></button><span>{quantity}</span><button type="button" aria-label={`Add one ${name}`} disabled={!product || product.priceCents === null || quantity >= Math.min(99, product.available ?? 99)} onClick={() => bag.update(id, 1)}><PlatformIcon glyph={Plus} size={15} /></button><button type="button" aria-label={`Remove ${name}`} onClick={() => bag.update(id, -quantity)} className="snap-cart-remove"><PlatformIcon glyph={Trash2} size={15} /></button></div> : <span className="snap-cart-quantity">Quantity: {quantity}</span>}
      </li>;
    })}</ul>}
    {entries.length > 0 && <p className="snap-cart-subtotal"><span>Subtotal</span><strong>{formatMoney(subtotal, bag.currency)}</strong></p>}
    {entries.length > 0 && threshold > 0 && <section className="my-3 space-y-1 text-xs">
      <p>{subtotal < threshold ? formatMoney(threshold - subtotal, bag.currency) + ' away from the free shipping threshold.' : 'Free shipping threshold reached.'}</p>
      <progress className="block w-full" value={Math.min(threshold, subtotal)} max={threshold} aria-label="Progress toward free shipping"/>
      <p>Available rates depend on your delivery address.</p>
    </section>}
    {entries.length > 0 && bag.settings.showCartNote && <CartNote key={bag.storeSlug} bag={bag}/>}
    {entries.some(([id]) => !bag.products.some((product) => product.id === id && product.priceCents !== null)) && <p className="snap-cart-note">Subtotal excludes unavailable products.</p>}
    {bag.settings.showRecommendations && suggested.length > 0 && <section className="snap-cart-recommendations"><h3>You may also like</h3>{suggested.map((item) => <div key={item.id}><Link href={item.href}>{item.title}</Link><button type="button" disabled={item.priceCents === null} onClick={() => bag.update(item.id, 1)}>Add</button></div>)}</section>}
    {bag.settings.continueShopping && <Link href={bag.storeSlug.startsWith('theme-preview-') ? `/theme-demos/${encodeURIComponent(bag.storeSlug.slice('theme-preview-'.length))}/products` : `/shop/${encodeURIComponent(bag.storeSlug)}`} onClick={() => bag.setOpen(false)} className="snap-cart-continue">Continue shopping</Link>}
    {entries.length > 0 && <div className="snap-cart-actions"><p className="snap-cart-note">Shipping, discounts and applicable tax are confirmed at checkout.</p><Link href={bag.storeSlug.startsWith('theme-preview-') ? `/theme-demos/${encodeURIComponent(bag.storeSlug.slice('theme-preview-'.length))}/shipping` : `/shop/${encodeURIComponent(bag.storeSlug)}/shipping`} className={`snap-cart-checkout ${bag.settings.checkoutButtonStyle === 'outline' ? 'is-outline' : ''}`}>Continue to shipping</Link></div>}
    {(!bag.quantities || entries.length > 0) && <button type="button" className="snap-cart-clear" onClick={bag.clear}>{count > 0 ? 'Clear bag' : 'Clear unavailable bag'}</button>}
  </>;
}

function CartSurface({ themeClass }: { themeClass: string }) {
  const bag = useShoppingBag();
  const surface = useRef<HTMLDivElement>(null);
  const bagOpen = bag?.open;
  const setBagOpen = bag?.setOpen;
  useStorefrontOverlay(surface, Boolean(bagOpen && bag?.settings.mode !== 'page'));
  useEffect(() => {
    if (!bagOpen || !setBagOpen) return;
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') setBagOpen(false); };
    window.addEventListener('keydown', onKeyDown); return () => window.removeEventListener('keydown', onKeyDown);
  }, [bagOpen, setBagOpen]);
  if (!bag || bag.settings.mode === 'page' || !bag.open) return null;
  const drawer = bag.settings.mode === 'drawer';
  return <div ref={surface} className={`snap-cart-surface ${themeClass} ${drawer ? 'is-drawer' : 'is-popout'} ${drawer && bag.settings.drawerPosition === 'left' ? 'is-left' : ''}${bag.previewViewport === 'mobile' ? ' is-editor-mobile-preview' : ''}`} data-animation={bag.settings.openAnimation}>
    {drawer && bag.settings.overlay && <button type="button" aria-label="Close cart" className="snap-cart-overlay" onClick={() => bag.setOpen(false)} />}
    <section role="dialog" aria-modal={drawer || bag.settings.overlay} aria-labelledby="snap-cart-title" className="snap-cart-panel">
      <div className="snap-cart-head"><div><h2 id="snap-cart-title">Your bag</h2><p>{Object.values(bag.quantities ?? {}).reduce((total, value) => total + value, 0)} items</p></div><button type="button" aria-label="Close cart" onClick={() => bag.setOpen(false)}><PlatformIcon glyph={X} size={20} /></button></div>
      <CartContents bag={bag} />
    </section>
  </div>;
}

export function ShoppingBagToggle({ onActivate }: { onActivate?: () => void } = {}) {
  const bag = useShoppingBag();
  if (!bag) throw new Error('Shopping bag must be inside its provider');
  const count = Object.values(bag.quantities ?? {}).reduce((sum, quantity) => sum + quantity, 0);
  const label = bag.quantities ? `Shopping bag, ${count} ${count === 1 ? 'item' : 'items'}` : 'Shopping bag unavailable';
  const icon = <ShoppingBagCountIcon count={bag.quantities ? count : null} />;
  if (bag.settings.mode === 'page') return <Link href={`/shop/${encodeURIComponent(bag.storeSlug)}/cart`} className="snap-cart-toggle" aria-label={label} onClick={onActivate}>{icon}</Link>;
  return <button type="button" className="snap-cart-toggle" aria-label={label} aria-expanded={bag.open} onClick={() => { onActivate?.(); bag.setOpen(!bag.open); }}>{icon}</button>;
}

export function CartPageView() {
  const bag = useShoppingBag();
  if (!bag) return null;
  return <main className="snap-cart-page"><p className="snap-cart-eyebrow">YOUR SELECTION</p><h1>Your bag</h1><CartContents bag={bag} /></main>;
}
