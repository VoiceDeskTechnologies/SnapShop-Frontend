'use client';

import { useEffect, useRef, useState, type ComponentProps, type DragEvent } from 'react';
import { WishlistLauncher } from '@/components/storefront/storefront-wishlist';
import { PagePresentationFrame } from '@/components/storefront/page-presentation';
import { isProductInspectorTarget, isProductBlockId, productBlockDragType, type ProductInspectorTarget } from '@/lib/product-template';
import type { PagePresentation } from '@/lib/storefront-page-layout';
import { StorefrontCanvas } from '@/components/storefront/storefront-canvas';
import { CartPageView, ShoppingBagProvider } from '@/components/theme-demo/shopping-bag';
import { ProductDetailClient } from '@/components/storefront/product-detail-client';
import { DraftStorefrontPage } from './draft-storefront-page';
import { buildStorefrontBagProducts } from '@/lib/storefront-bag';
import { sectionZone } from '@/lib/storefront-sections';
import type { CatalogFilterSettings } from '@/lib/catalog-filter-settings';
import { applyThemeSectionPatch, designDragType, draftPageKind, previewChannel as channel, type DraftPage, type PreviewProductDetail } from '@/lib/theme-preview';

export type ThemePreviewState = Omit<ComponentProps<typeof StorefrontCanvas>, 'onSelect'> & {
  wishlistEmbed?: boolean;
  pagePreview?: { title: string; body?: string; entries?: { title: string; href: string }[] };
  commerce?: { type: string; position: string; product?: PreviewProductDetail | null; contextName?: string };
  storeSlug: string;
  currency: string;
  cartSettings: ComponentProps<typeof ShoppingBagProvider>['settings'];
  viewport: ComponentProps<typeof ShoppingBagProvider>['previewViewport'];
  nativePageSplit?: number;
  presentation?: PagePresentation;
  selectedProduct?: ProductInspectorTarget;
  draftPage?: DraftPage;
  draftProduct?: PreviewProductDetail | null;
  merchantProductId?: string;
  collectionProducts?: string[] | null;
  catalogFilters?: CatalogFilterSettings;
  policyBody?: string;
  checkoutValues?: Record<string, string | boolean>;
  countryCode?: string;
};

function send(type: string, data: Record<string, unknown> = {}) {
  window.parent.postMessage({ channel, type, ...data }, window.location.origin);
}

export function ThemePreview() {
  const [state, setState] = useState<ThemePreviewState>();
  const marker = useRef<HTMLElement | null>(null);
  const productEntrance = useRef<{ product: string; path: string; query: string } | null>(null);
  useEffect(() => {
    if (window.parent === window) return;
    function receive(event: MessageEvent) {
      if (event.source !== window.parent || event.origin !== window.location.origin || event.data?.channel !== channel) return;
      if (event.data.type === 'request-ready') send('ready');
      if (event.data.type === 'replace') setState(event.data.state);
      if (event.data.type === 'patch') setState(current => current && ({
        ...current, ...event.data.state,
        sections: event.data.state.sections ?? applyThemeSectionPatch(current.sections, event.data.sectionPatch),
      }));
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

  const pageKey = state?.draftPage?.path ?? state?.pagePreview?.title ?? state?.commerce?.contextName;
  useEffect(() => { window.scrollTo(0, 0); }, [pageKey]);

  function clearMarker() {
    if (marker.current) delete marker.current.dataset.insert;
    marker.current = null;
  }

  function dragOver(event: DragEvent<HTMLDivElement>) {
    if (state?.interactive && event.dataTransfer.types.includes(productBlockDragType)) {
      const target = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-product-preview-block]') : null;
      if (!target || !isProductBlockId(target.dataset.productPreviewBlock)) { clearMarker(); return; }
      event.preventDefault();
      event.dataTransfer.dropEffect = 'move';
      clearMarker();
      const bounds = target.getBoundingClientRect();
      target.dataset.insert = event.clientY < bounds.top + bounds.height / 2 ? 'before' : 'after';
      marker.current = target;
      return;
    }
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
  const { storeSlug, currency, cartSettings, viewport, commerce, pagePreview, wishlistEmbed, nativePageSplit, presentation,
    draftPage, draftProduct, merchantProductId, catalogFilters, collectionProducts, checkoutValues, countryCode, policyBody, selectedProduct, ...canvas } = state;
  const firstTemplate = canvas.sections.filter(section => sectionZone(section) === 'header').length;
  const firstFooter = canvas.sections.filter(section => sectionZone(section) !== 'footer').length;
  const splitAt = commerce?.position === 'after' ? firstTemplate : firstFooter;
  const detail = draftProduct ?? commerce?.product;
  const bagProducts = buildStorefrontBagProducts(storeSlug, canvas.products.map(product => ({
    handle: product.id, title: product.title, vendor: product.vendor, price_cents: product.priceCents == null ? null : String(product.priceCents),
    variants: detail?.handle === product.id ? detail.product.variants : product.variants?.map(variant => ({
      id: variant.id, title: variant.title, price_cents: String(variant.priceCents), available: variant.available,
    })),
  })));
  const onSelect: NonNullable<ComponentProps<typeof StorefrontCanvas>['onSelect']> = (id, element, blockId) => send('select', { id, element, blockId });
  const navigate = (path: string, query = '') => send('navigate', { path, query });
  const storefrontPath = (url: URL) => url.origin === window.location.origin && (url.pathname === canvas.base || url.pathname.startsWith(canvas.base + '/'));
  const checkoutPreview = draftPage && draftPageKind(draftPage.path) === 'checkout';
  return <div className="ssc-theme-preview min-h-dvh" onClickCapture={event => {
    if (!(event.target instanceof Element)) return;
    if (canvas.interactive && !event.target.closest('.ssc-pdp-lightbox')) {
      const target = event.target.closest('[data-product-preview-block]')?.getAttribute('data-product-preview-block');
      if (isProductInspectorTarget(target)) {
        event.preventDefault();
        event.stopPropagation();
        const action = event.target.closest<HTMLElement>('[data-product-action]')?.dataset.productAction;
        if (action) send('product-block-action', { id: target, action });
        else send('select-product', { target });
        return;
      }
    }
    const link = event.target.closest('a');
    if (!link || !link.href || link.getAttribute('href')?.startsWith('#')) return;
    if (canvas.interactive && link.closest('[data-slot]') && !link.matches('.snap-cart-toggle') && !link.closest('.ssc-header, .ssc-footer')) return;
    const url = new URL(link.href);
    if (storefrontPath(url)) {
      event.preventDefault();
      if (canvas.interactive) event.stopPropagation();
      const path = url.pathname.slice(canvas.base.length);
      if (link.matches('.ssc-pdp-back') && draftPage?.path === productEntrance.current?.product && productEntrance.current) {
        const entrance = productEntrance.current;
        productEntrance.current = null;
        navigate(entrance.path, entrance.query);
        return;
      }
      if (/^\/products\/[^/]+$/.test(path) && draftPage) {
        const query = new URLSearchParams(draftPage.query);
        productEntrance.current = { product: path, path: draftPage.path, query: query.toString() };
      }
      navigate(path, url.search.slice(1));
    } else if (url.protocol === 'http:' || url.protocol === 'https:') {
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
    }
  }} onSubmitCapture={event => {
    if (!(event.target instanceof HTMLFormElement) || event.target.method.toLowerCase() !== 'get') return;
    const url = new URL(event.target.action);
    if (!storefrontPath(url)) return;
    event.preventDefault();
    const params = new URLSearchParams(url.search);
    for (const [key, value] of new FormData(event.target)) if (typeof value === 'string') params.set(key, value);
    navigate(url.pathname.slice(canvas.base.length), params.toString());
  }} onDragOver={dragOver} onDragLeave={event => {
    if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) clearMarker();
  }} onDrop={event => {
    const block = event.dataTransfer.getData(productBlockDragType);
    if (block) {
      const target = marker.current;
      clearMarker();
      if (!canvas.interactive || !isProductBlockId(block) || !isProductBlockId(target?.dataset.productPreviewBlock)) return;
      event.preventDefault();
      const bounds = target!.getBoundingClientRect();
      send('product-block-action', { action: 'move', id: block, to: target!.dataset.productPreviewBlock, after: event.clientY >= bounds.top + bounds.height / 2 });
      return;
    }
    const id = event.dataTransfer.getData(designDragType);
    const target = marker.current;
    const position = target ? Number(target.dataset.slot) + Number(target.dataset.insert === 'after') : canvas.sections.length;
    clearMarker();
    if (!id || (!target && canvas.sections.some(section => section.enabled))) return;
    event.preventDefault();
    send('insert', { id, position });
  }}>
    <ShoppingBagProvider previewViewport={viewport} storeSlug={storeSlug} products={bagProducts} currency={currency} settings={cartSettings}>
      {draftPage && nativePageSplit !== undefined ? <>
        {!checkoutPreview && <div className={canvas.sections.slice(0, firstTemplate).some(section => section.enabled && section.type === 'header' && section.settings.sticky) ? 'ssc-shared-sticky-header' : undefined}>
          <StorefrontCanvas {...canvas} embedded sections={canvas.sections.slice(0, firstTemplate)} onSelect={onSelect}/>
        </div>}
        <StorefrontCanvas {...canvas} embedded sections={canvas.sections.slice(firstTemplate, nativePageSplit)} slotOffset={firstTemplate} onSelect={onSelect}/>
        <PagePresentationFrame value={presentation} appearance={canvas.appearance}>
          {draftPage.path === '/cart' ? <CartPageView/> : <DraftStorefrontPage state={{ ...state, draftPage }} navigate={navigate}/>}
        </PagePresentationFrame>
        <StorefrontCanvas {...canvas} embedded sections={canvas.sections.slice(nativePageSplit, firstFooter)} slotOffset={nativePageSplit} onSelect={onSelect}/>
        {!checkoutPreview && <StorefrontCanvas {...canvas} embedded sections={canvas.sections.slice(firstFooter)} slotOffset={firstFooter} onSelect={onSelect}/>}
      </> : commerce ? <>
        <StorefrontCanvas {...canvas} sections={canvas.sections.slice(0, splitAt)} onSelect={onSelect}/>
        <PagePresentationFrame value={presentation} appearance={canvas.appearance}>{commerce.type === 'cart' ? <CartPageView/> : commerce.type === 'product' && detail
          ? <div className="ssc-pdp-wrap"><ProductDetailClient key={detail.handle} slug={storeSlug} handle={detail.handle} product={detail.product} reviews={detail.reviews} blocks={presentation?.productBlocks} blockStyles={presentation?.productStyles} media={presentation?.productMedia} sourceValues={canvas.sourceValues} wishlistAvailable={wishlistEmbed} preview inspecting={canvas.interactive} selectedProduct={selectedProduct} related={canvas.products.filter(item => item.id !== detail.handle).map(item => ({ ...item, cartId: item.variants?.length === 1 && item.variants[0]!.available > 0 ? item.id + '::' + item.variants[0]!.id : undefined }))} currency={currency} theme={canvas.theme ?? 'fashion-snapshop'} translations={canvas.translations} locale={canvas.locale} imageBase={merchantProductId ? `/products/${encodeURIComponent(merchantProductId)}/images` : undefined}/></div>
          : <div className="border-y border-gray-200 bg-white p-6"><h1 className="text-2xl font-semibold">{commerce.contextName ?? (commerce.type === 'collection' ? 'Collection' : 'Product')}</h1>
            {commerce.type === 'product' && commerce.contextName && <p className="mt-2 text-sm text-gray-600">{commerce.product === null ? 'Product details are unavailable.' : 'Loading product details...'}</p>}
          </div>}</PagePresentationFrame>
        <StorefrontCanvas {...canvas} sections={canvas.sections.slice(splitAt)} slotOffset={splitAt} onSelect={onSelect}/>
      </> : pagePreview ? <>
        <StorefrontCanvas {...canvas} sections={canvas.sections.slice(0, firstFooter)} onSelect={onSelect}/>
        <PagePresentationFrame value={presentation} appearance={canvas.appearance}><main className="mx-auto max-w-3xl space-y-4 px-6 py-12"><h1 className="text-3xl font-semibold">{pagePreview.title}</h1>
          {pagePreview.body && <p className="whitespace-pre-wrap">{pagePreview.body}</p>}
          {pagePreview.entries && <ul className="space-y-2">{pagePreview.entries.map(entry => <li key={entry.href}><a href={entry.href} className="block rounded border border-gray-200 p-3 hover:underline">{entry.title}</a></li>)}</ul>}
        </main></PagePresentationFrame>
        <StorefrontCanvas {...canvas} sections={canvas.sections.slice(firstFooter)} slotOffset={firstFooter} onSelect={onSelect}/>
      </> : <StorefrontCanvas {...canvas} onSelect={onSelect}/>}
      {wishlistEmbed && <WishlistLauncher base={canvas.base} preview/>}
    </ShoppingBagProvider>
  </div>;
}
