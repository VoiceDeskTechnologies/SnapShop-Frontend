import { useLayoutEffect, useState, useSyncExternalStore, type RefObject } from 'react';
import type { Device } from '@/lib/storefront-elements';

function subscribe(notify: () => void) {
  window.addEventListener('resize', notify);
  return () => window.removeEventListener('resize', notify);
}

function currentDevice(): Device {
  return window.innerWidth <= 760 ? 'mobile' : window.innerWidth <= 1024 ? 'tablet' : 'desktop';
}

export function fitPreview(preview: HTMLElement, stage: HTMLElement, device: Device) {
  const css = getComputedStyle(stage);
  const availableWidth = stage.clientWidth - parseFloat(css.paddingLeft) - parseFloat(css.paddingRight);
  const availableHeight = stage.clientHeight - parseFloat(css.paddingTop) - parseFloat(css.paddingBottom);
  if (availableWidth <= 0 || availableHeight <= 0) return;

  const width = device === 'mobile' ? 406 : device === 'tablet' ? 820 : Math.max(1080, availableWidth);
  const scale = Math.min(1, availableWidth / width, device === 'mobile' ? availableHeight / 860 : 1);
  const height = device === 'mobile' ? 860 : Math.floor(availableHeight / scale);

  // Reserve the scaled footprint while keeping the iframe's viewport at full size.
  preview.style.setProperty('--preview-width', width + 'px');
  preview.style.setProperty('--preview-height', height + 'px');
  preview.style.setProperty('--preview-scale', String(scale));
}

export function usePreviewSize(ref: RefObject<HTMLDivElement | null>, toolsOpen: boolean) {
  const automatic = useSyncExternalStore(subscribe, currentDevice, (): Device => 'desktop');
  const [selection, select] = useState<Device | null>(null);
  const device = selection ?? automatic;
  useLayoutEffect(() => {
    const preview = ref.current;
    const parent = preview?.parentElement;
    if (!preview || !parent) return;
    const resize = () => fitPreview(preview, parent, device);
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(parent);
    return () => observer.disconnect();
  }, [device, ref, toolsOpen]);
  return [device, select] as const;
}
