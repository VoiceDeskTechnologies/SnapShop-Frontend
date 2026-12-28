<<<<<<< HEAD
import type { StorefrontSection } from './storefront-sections';

=======
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
export const designDragType = 'application/x-snapshop-design';
export const previewChannel = 'snapshop-theme-preview';

export type PreviewProductDetail = {
  handle: string;
  product: import('react').ComponentProps<typeof import('@/components/storefront/product-detail-client').ProductDetailClient>['product'];
};
<<<<<<< HEAD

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
=======
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
