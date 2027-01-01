'use client';

import { ArrowLeft } from 'lucide-react';
import { useEffect } from 'react';

function shoppingLocation(url: URL, base: string, origin: string) {
  if (url.origin !== origin) return false;
  const path = url.pathname.replace(/\/$/, '');
  if (path === base) return true;
  const storefrontPath = path.startsWith(base + '/') ? path.slice(base.length) : path;
  return /^(?:\/(?:products|collections)(?:\/[^/]+)?|\/search)$/.test(storefrontPath);
}

export function TrackProductEntrance({ base }: { base: string }) {
  useEffect(() => {
    function remember(event: MouseEvent) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(link instanceof HTMLAnchorElement) || (link.target && link.target !== '_self') || link.hasAttribute('download')) return;
      const to = new URL(link.href);
      const from = new URL(location.href);
      if (to.origin !== from.origin || !to.pathname.startsWith(base + '/products/') ||
          to.pathname === from.pathname || !shoppingLocation(from, base, location.origin)) return;
      try { sessionStorage.setItem('kwikpages:product-return:' + base, JSON.stringify({ to: to.pathname, from: from.href })); } catch { /* Storage can be unavailable. */ }
    }
    document.addEventListener('click', remember, true);
    return () => document.removeEventListener('click', remember, true);
  }, [base]);
  return null;
}

export function ProductBackLink({ base, collections, preview }: { base: string; collections?: boolean; preview?: boolean }) {
  const fallback = base + (collections ? '/collections' : '/products');
  return <a className="ssc-pdp-back" href={fallback} onClick={event => {
    if (preview || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    let previous = document.referrer;
    let cameFromShopLink = false;
    try {
      const key = 'kwikpages:product-return:' + base;
      const entry = JSON.parse(sessionStorage.getItem(key) ?? 'null') as { to?: unknown; from?: unknown } | null;
      if (entry?.to === location.pathname && typeof entry.from === 'string') {
        sessionStorage.removeItem(key);
        previous = entry.from;
        cameFromShopLink = true;
      }
    } catch { /* The referrer can still provide a destination. */ }
    if (!previous) return;
    try {
      const destination = new URL(previous);
      if (destination.pathname === location.pathname || !shoppingLocation(destination, base, location.origin)) return;
      event.preventDefault();
      if (cameFromShopLink && history.length > 1) history.back();
      else location.assign(destination.href);
    } catch { /* Follow the catalog link if the return location is invalid. */ }
  }}><ArrowLeft size={16} aria-hidden="true"/> Continue shopping</a>;
}
