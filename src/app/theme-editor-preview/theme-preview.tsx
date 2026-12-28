<<<<<<< HEAD
'use client';

import { useEffect, useRef, useState, type ComponentProps, type DragEvent } from 'react';
import { WishlistLauncher } from '@/components/storefront/storefront-wishlist';
=======
﻿'use client';

import { useEffect, useRef, useState, type ComponentProps, type DragEvent } from 'react';
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
import { StorefrontCanvas } from '@/components/storefront/storefront-canvas';
import { CartPageView, ShoppingBagProvider } from '@/components/theme-demo/shopping-bag';
import { ProductDetailClient } from '@/components/storefront/product-detail-client';
import { buildStorefrontBagProducts } from '@/lib/storefront-bag';
import { sectionZone } from '@/lib/storefront-sections';
<<<<<<< HEAD
import { applyThemeSectionPatch, designDragType, previewChannel as channel, type PreviewProductDetail } from '@/lib/theme-preview';

export type ThemePreviewState = Omit<ComponentProps<typeof StorefrontCanvas>, 'onSelect'> & {
  wishlistEmbed?: boolean;
  pagePreview?: { title: string; body?: string; entries?: string[] };
=======
import { designDragType, previewChannel as channel, type PreviewProductDetail } from '@/lib/theme-preview';

export type ThemePreviewState = Omit<ComponentProps<typeof StorefrontCanvas>, 'onSelect'> & {
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
  commerce?: { type: string; position: string; product?: PreviewProductDetail | null; contextName?: string };
  storeSlug: string;
  currency: string;
  cartSettings: ComponentProps<typeof ShoppingBagProvider>['settings'];
  viewport: ComponentProps<typeof ShoppingBagProvider>['previewViewport'];
};

function send(type: string, data: Record<string, unknown> = {}) {
  window.parent.postMessage({ channel, type, ...data }, window.location.origin);
}

export function ThemePreview() {
  const [state, setState] = useState<ThemePreviewState>();
  const marker = useRef<HTMLElement | null>(null);
  useEffect(() => {
    if (window.parent === window) return;
    function receive(event: MessageEvent) {
      if (event.source !== window.parent || event.origin !== window.location.origin || event.data?.channel !== channel) return;
      if (event.data.type === 'request-ready') send('ready');
      if (event.data.type === 'replace') setState(event.data.state);
<<<<<<< HEAD
      if (event.data.type === 'patch') setState(current => current && ({
        ...current, ...event.data.state,
        sections: event.data.state.sections ?? applyThemeSectionPatch(current.sections, event.data.sectionPatch),
      }));
=======
      if (event.data.type === 'patch') setState(current => current && ({ ...current, ...event.data.state }));
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
    }
    function forwardShortcut(event: KeyboardEvent) {
      if (event.key === 'Escape') { send('shortcut', { action: 'escape' }); return; }
      if ((!event.ctrlKey && !event.metaKey) || event.altKey) return;
      const key = event.key.toLowerCase();
      const typing = event.target instanceof HTMLElement && (event.target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(event.target.tagName));
      const action = key === 's' ? 'save' : typing ? undefined
        : key === 'y' || (key === 'z' && event.shiftKey) ? 'redo' : key === 'z' ? 'undo' : undefined;
      if (action) { event.preventDefault(); send('shortcut', { action }); }
    }
    window.addEventListener('keydown', forwardShortcut);
    window.addEventListener('message', receive);
    send('ready');
    return () => {
      window.removeEventListener('message', receive);
      window.removeEventListener('keydown', forwardShortcut);
    };
  }, []);

  function clearMarker() {
    if (marker.current) delete marker.current.dataset.insert;
    marker.current = null;
  }

  function dragOver(event: DragEvent<HTMLDivElement>) {
    if (!event.dataTransfer.types.includes(designDragType)) return;
    event.preventDefault();
    event.dataTransfer.dropEffect = 'copy';
    clearMarker();
    const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-slot]') : null;
    if (!target) return;
    const bounds = target.getBoundingClientRect();
    target.dataset.insert = event.clientY < bounds.top + bounds.height / 2 ? 'before' : 'after';
    marker.current = target;
  }

  if (!state) return <p role="status" className="p-4 text-sm text-gray-600">Loading storefront preview…</p>;
<<<<<<< HEAD
  const { storeSlug, currency, cartSettings, viewport, commerce, pagePreview, wishlistEmbed, ...canvas } = state;
=======
  const { storeSlug, currency, cartSettings, viewport, commerce, ...canvas } = state;
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
  const firstTemplate = canvas.sections.filter(section => sectionZone(section) === 'header').length;
  const firstFooter = canvas.sections.filter(section => sectionZone(section) !== 'footer').length;
  const splitAt = commerce?.position === 'after' ? firstTemplate : firstFooter;
  const detail = commerce?.product;
  const bagProducts = buildStorefrontBagProducts(storeSlug, canvas.products.map(product => ({
<<<<<<< HEAD
    handle: product.id, title: product.title, vendor: product.vendor, price_cents: product.priceCents == null ? null : String(product.priceCents),
=======
    handle: product.id, title: product.title, price_cents: product.priceCents == null ? null : String(product.priceCents),
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
    variants: detail?.handle === product.id ? detail.product.variants : undefined,
  })));
  const onSelect: NonNullable<ComponentProps<typeof StorefrontCanvas>['onSelect']> = (id, element) => send('select', { id, element });
  return <div className="min-h-dvh" onClickCapture={event => {
    if (!(event.target instanceof Element) || (canvas.interactive && event.target.closest('[data-slot]'))) return;
    const link = event.target.closest('a');
    if (!link || !link.href) return;
    const url = new URL(link.href);
    if (url.origin === window.location.origin && (url.pathname === canvas.base || url.pathname.startsWith(canvas.base + '/'))) {
      event.preventDefault();
      send('navigate', { path: url.pathname.slice(canvas.base.length), title: link.innerText.trim() });
    } else if (url.protocol === 'http:' || url.protocol === 'https:') {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  }} onDragOver={dragOver} onDragLeave={event => {
    if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) clearMarker();
  }} onDrop={event => {
    const id = event.dataTransfer.getData(designDragType);
    const target = marker.current;
    const position = target ? Number(target.dataset.slot) + Number(target.dataset.insert === 'after') : canvas.sections.length;
    clearMarker();
    if (!id || (!target && canvas.sections.some(section => section.enabled))) return;
    event.preventDefault();
    send('insert', { id, position });
  }}>
    <ShoppingBagProvider previewViewport={viewport} storeSlug={storeSlug} products={bagProducts} currency={currency} settings={cartSettings}>
      {commerce ? <>
        <StorefrontCanvas {...canvas} sections={canvas.sections.slice(0, splitAt)} onSelect={onSelect}/>
        {commerce.type === 'cart' ? <CartPageView/> : commerce.type === 'product' && detail
<<<<<<< HEAD
          ? <div className="ssc-pdp-wrap"><ProductDetailClient key={detail.handle} slug={storeSlug} handle={detail.handle} product={detail.product} currency={currency} theme={canvas.theme ?? 'fashion-snapshop'} translations={canvas.translations} locale={canvas.locale}/></div>
          : <div className="border-y border-gray-200 bg-white p-6"><h1 className="text-2xl font-semibold">{commerce.contextName ?? (commerce.type === 'collection' ? 'Collection' : 'Product')}</h1>
            {commerce.type === 'product' && commerce.contextName && <p className="mt-2 text-sm text-gray-600">{commerce.product === null ? 'Product details are unavailable.' : 'Loading product details...'}</p>}
          </div>}
        <StorefrontCanvas {...canvas} sections={canvas.sections.slice(splitAt)} slotOffset={splitAt} onSelect={onSelect}/>
      </> : pagePreview ? <>
        <StorefrontCanvas {...canvas} sections={canvas.sections.slice(0, firstFooter)} onSelect={onSelect}/>
        <article className="mx-auto max-w-3xl space-y-4 px-6 py-12"><h1 className="text-3xl font-semibold">{pagePreview.title}</h1>
          {pagePreview.body && <p className="whitespace-pre-wrap">{pagePreview.body}</p>}
          {pagePreview.entries && <ul className="space-y-2">{pagePreview.entries.map((entry, index) => <li key={index} className="rounded border border-gray-200 p-3">{entry}</li>)}</ul>}
        </article>
        <StorefrontCanvas {...canvas} sections={canvas.sections.slice(firstFooter)} slotOffset={firstFooter} onSelect={onSelect}/>
      </> : <StorefrontCanvas {...canvas} onSelect={onSelect}/>}
      {wishlistEmbed && <WishlistLauncher base={canvas.base} preview/>}
=======
          ? <div className="ssc-pdp-wrap"><ProductDetailClient key={detail.handle} slug={storeSlug} handle={detail.handle} product={detail.product} currency={currency} theme={canvas.theme ?? 'fashion-snapshop'}/></div>
          : <div className="border-y border-gray-200 bg-white p-6"><h1 className="text-2xl font-semibold">{commerce.contextName ?? (commerce.type === 'collection' ? 'Collection' : 'Product')}</h1>
            {commerce.type === 'product' && commerce.contextName && <p className="mt-2 text-sm text-gray-600">{commerce.product === null ? 'Product details are unavailable.' : 'Loading product details?'}</p>}
          </div>}
        <StorefrontCanvas {...canvas} sections={canvas.sections.slice(splitAt)} slotOffset={splitAt} onSelect={onSelect}/>
      </> : <StorefrontCanvas {...canvas} onSelect={onSelect}/>}
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
    </ShoppingBagProvider>
  </div>;
}
