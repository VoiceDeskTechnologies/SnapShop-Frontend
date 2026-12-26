import { useLayoutEffect, useState, useSyncExternalStore, type RefObject } from 'react';
import type { Device } from '@/lib/storefront-elements';

function subscribe(notify: () => void) {
  window.addEventListener('resize', notify);
  return () => window.removeEventListener('resize', notify);
}

function currentDevice(): Device {
  return window.innerWidth <= 760 ? 'mobile' : window.innerWidth <= 1024 ? 'tablet' : 'desktop';
}

export function usePreviewSize(ref: RefObject<HTMLDivElement | null>, toolsOpen: boolean) {
  const automatic = useSyncExternalStore(subscribe, currentDevice, (): Device => 'desktop');
  const [selection, select] = useState<Device | null>(null);
  const device = selection ?? automatic;
  useLayoutEffect(() => {
    const preview = ref.current;
    const parent = preview?.parentElement;
    if (!preview || !parent) return;
    // Keep the requested CSS layout width even when the surrounding editor is narrower.
    const resize = () => {
      const css = getComputedStyle(parent);
      const available = Math.floor(parent.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight));
      if (!available) return;
      const width = device === 'desktop' ? Math.max(1120, available)
        : device === 'tablet' ? 820 : Math.min(440, available);
      preview.style.width = width + 'px';
      preview.style.maxWidth = 'none';
      preview.style.zoom = String(Math.min(1, available / width));
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [device, ref, toolsOpen]);
  return [device, select] as const;
}
