import type { CanvasMenuItem } from '@/components/storefront/storefront-canvas';

export const starterMenuLinks = [
  { label: 'Home', href: '/' },
  { label: 'Shop', href: '/products' },
  { label: 'Collections', href: '/collections' },
];

export function resolveStorefrontHref(href: string, base: string) {
  if (/^(https?:\/\/|mailto:|tel:)/i.test(href) || href.startsWith('#')) return href;
  const path = href.startsWith('/') ? href : `/${href}`;
  if (base.startsWith('/theme-demos/')) {
    if (path === '/products' || path === '/collections') return `${base}${path}`;
    if (path.startsWith('/products/') || path.startsWith('/collections/')) return `${base}${path}`;
  }
  if (path === base || path.startsWith(`${base}/`) || path.startsWith('/shop/') || path.startsWith('/theme-demos/')) return path;
  return `${base}${path === '/' ? '' : path}`;
}

export function resolveStoreNavigation(menuItems: CanvasMenuItem[] | undefined, base: string, fallback: { href: string; label: string }[]) {
  if (!menuItems?.length) return fallback;
  return menuItems.map((item) => ({
    label: item.label,
    href: resolveStorefrontHref(item.href, base),
  }));
}
