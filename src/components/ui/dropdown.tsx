'use client';

import { useEffect, useEffectEvent, useRef, type ReactNode, type RefObject } from 'react';

export function useMenuDismiss(ref: RefObject<HTMLElement | null>, open: boolean | 'native', close: () => void) {
  const dismiss = useEffectEvent(close);
  useEffect(() => {
    if (!open) return;
    // A native details element opens before its asynchronous toggle event.
    function isOpen() {
      return open === 'native' ? ref.current instanceof HTMLDetailsElement && ref.current.open : open;
    }
    function outside(event: Event) {
      if (isOpen() && ref.current && !event.composedPath().includes(ref.current)) dismiss();
    }
    function escape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented || !isOpen()) return;
      const trigger = ref.current?.querySelector<HTMLElement>(':scope > summary, :scope > button[aria-expanded]');
      dismiss();
      trigger?.focus({ preventScroll: true });
    }
    document.addEventListener('pointerdown', outside, true);
    document.addEventListener('focusin', outside, true);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', outside, true);
      document.removeEventListener('focusin', outside, true);
      document.removeEventListener('keydown', escape);
    };
  }, [ref, open]);
}

// Keep native summary activation and server-rendered links and forms.
export function Dropdown({ className, children }: { className: string; children: ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);
  function close() {
    if (ref.current) ref.current.open = false;
  }
  useMenuDismiss(ref, 'native', close);
  return <details ref={ref} className={className}
    onSubmit={close}
    onClick={event => {
      if (event.target instanceof Element && event.target.closest('a[href]')) close();
    }}>
    {children}
  </details>;
}
