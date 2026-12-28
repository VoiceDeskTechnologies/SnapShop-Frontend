export const designDragType = 'application/x-snapshop-design';
export const previewChannel = 'snapshop-theme-preview';

export type PreviewProductDetail = {
  handle: string;
  product: import('react').ComponentProps<typeof import('@/components/storefront/product-detail-client').ProductDetailClient>['product'];
};
