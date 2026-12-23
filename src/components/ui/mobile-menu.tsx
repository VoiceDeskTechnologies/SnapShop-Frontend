'use client';

import { Menu, X } from 'lucide-react';
import { useEffect, useId, useRef, useState, type ReactNode } from 'react';

export function MobileMenu({ label, panelClassName, children }: { label: string; panelClassName: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const container = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    function onPointerDown(event: PointerEvent) {
      if (event.target instanceof Node && !container.current?.contains(event.target)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
        trigger.current?.focus();
      }
    }
    const desktop = window.matchMedia('(min-width: 768px)');
    function onViewportChange(event: MediaQueryListEvent) {
      if (event.matches) setOpen(false);
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    desktop.addEventListener('change', onViewportChange);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
      desktop.removeEventListener('change', onViewportChange);
    };
  }, [open]);

  return <div ref={container} className="relative shrink-0 md:hidden">
    <button ref={trigger} type="button" aria-label={`${open ? 'Close' : 'Open'} ${label} menu`} aria-expanded={open}
      aria-controls={id} onClick={() => setOpen((value) => !value)}
      className="grid size-11 place-items-center rounded-lg">
      {open ? <X className="size-5" aria-hidden="true" /> : <Menu className="size-5" aria-hidden="true" />}
    </button>
    <div id={id} hidden={!open} className={panelClassName} onClick={(event) => {
      if (event.target instanceof Element && event.target.closest('a, button')) {
        setOpen(false);
        trigger.current?.focus();
      }
    }}>{children}</div>
  </div>;
}
