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
    preview.style.removeProperty('width');
    preview.style.removeProperty('max-width');
    // Scale the frame around a real viewport so its contents keep the same responsive layout.
    const resize = () => {
      const css = getComputedStyle(parent);
      const availableWidth = parent.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
      if (availableWidth <= 0) return;
      if (device === 'mobile') {
        const availableHeight = parent.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
        if (availableHeight <= 0) return;
        preview.style.zoom = String(Math.min(1, availableWidth / preview.offsetWidth, availableHeight / preview.offsetHeight));
        return;
      }
      const width = device === 'desktop' ? Math.max(1080, availableWidth) : 820;
      preview.style.width = width + 'px';
      preview.style.maxWidth = 'none';
      preview.style.zoom = String(Math.min(1, availableWidth / width));
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [device, ref, toolsOpen]);
  return [device, select] as const;
}
