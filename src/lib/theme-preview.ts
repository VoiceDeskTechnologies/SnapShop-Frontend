import type { StorefrontSection } from './storefront-sections';
import { getStorefrontInfoPage } from './storefront-info';

export const designDragType = 'application/x-snapshop-design';
export const previewChannel = 'snapshop-theme-preview';

export type PreviewProductDetail = {
  handle: string;
  reviews?: import('./product-template').ProductReviews | null;
  product: import('react').ComponentProps<typeof import('@/themes/shared/product/product-detail-client').ProductDetailClient>['product'];
};

export type DraftPage = {
  path: string;
  title: string;
  query: Record<string, string>;
};

export function draftPageKind(path: string) {
  if (path === '/products' || path === '/search') return 'catalog';
  if (path === '/collections') return 'collections';
  if (/^\/collections\/[^/]+$/.test(path)) return 'collection';
  if (/^\/products\/[^/]+$/.test(path)) return 'product';
  if (/^\/policies\/[^/]+$/.test(path)) return 'policy';
  if (getStorefrontInfoPage(path)) return 'policy';
  if (path === '/shipping' || path === '/checkout') return 'checkout';
  return 'missing';
}

export type ThemeSectionPatch = [index: number, section: StorefrontSection][];

export function diffThemeSections(previous: StorefrontSection[], next: StorefrontSection[]): ThemeSectionPatch | undefined {
  if (previous === next) return [];
  if (previous.length !== next.length || previous.some((section, index) => section.id !== next[index]?.id)) return undefined;
  return next.flatMap((section, index) => previous[index] === section ? [] : [[index, section]]);
}

export function applyThemeSectionPatch(sections: StorefrontSection[], patch?: ThemeSectionPatch) {
  if (!patch?.length) return sections;
  const result = [...sections];
  for (const [index, section] of patch) if (result[index]?.id === section.id) result[index] = section;
  return result;
}
