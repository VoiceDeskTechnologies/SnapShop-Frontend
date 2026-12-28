'use client';

import { useLayoutEffect, type RefObject } from 'react';

export function positionStorefrontOverlay(surface: HTMLElement, header?: HTMLElement | null) {
  const bottom = header?.getBoundingClientRect().bottom ?? 0;
  surface.style.setProperty('--storefront-header-bottom', Math.max(0, bottom) + 'px');
}

export function useStorefrontOverlay(ref: RefObject<HTMLElement | null>, open = true) {
  useLayoutEffect(() => {
    const surface = ref.current;
    if (!open || !surface) return;
    const selector = 'header.ssc-header, header:has(.snap-cart-toggle)';
    const observer = new ResizeObserver(update);
    let header: HTMLElement | null | undefined;
    function update() {
      const next = surface?.closest<HTMLElement>(selector)
        ?? Array.from(document.querySelectorAll<HTMLElement>(selector)).find(candidate => candidate.getClientRects().length > 0);
      if (next !== header) {
        if (header) observer.unobserve(header);
        if (next) observer.observe(next);
        header = next;
      }
      if (surface) positionStorefrontOverlay(surface, header);
    }
    observer.observe(document.body);
    update();
    window.addEventListener('scroll', update, { capture: true, passive: true });
    window.addEventListener('resize', update);
    window.visualViewport?.addEventListener('resize', update);
    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', update, true);
      window.removeEventListener('resize', update);
      window.visualViewport?.removeEventListener('resize', update);
    };
  }, [open, ref]);
}
