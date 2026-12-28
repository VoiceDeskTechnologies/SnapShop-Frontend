'use client';

import { Menu, X } from 'lucide-react';
import { useMenuDismiss } from './dropdown';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

export function MobileMenu({ label, panelClassName, anchorToHeader = false, children }: {
  label: string;
  panelClassName: string;
  anchorToHeader?: boolean;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  useMenuDismiss(container, open, () => setOpen(false));

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia('(min-width: 768px)');
    function onViewportChange(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }
    desktop.addEventListener('change', onViewportChange);
    return () => {
      desktop.removeEventListener('change', onViewportChange);
    };
  }, [open]);

  return <div ref={container} className={anchorToHeader ? 'shrink-0 md:hidden' : 'relative shrink-0 md:hidden'}>
    <button ref={trigger} type="button" aria-label={`${open ? 'Close' : 'Open'} ${label} menu`} aria-expanded={open}
      aria-controls={id} onClick={() => setOpen((value) => !value)}
      className="grid size-11 place-items-center rounded-lg">
      {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
    </button>
    <div id={id} hidden={!open} className={panelClassName} onClick={(event) => {
      if (event.target instanceof Element && event.target.closest('a, button:not([aria-expanded])')) {
        setOpen(false);
        trigger.current?.focus();
      }
    }}>{children}</div>
  </div>;
}
