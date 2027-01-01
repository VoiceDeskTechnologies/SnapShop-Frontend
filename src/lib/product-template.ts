export const productInformationBlocks = {
  browse: 'Continue shopping',
  vendor: 'Vendor',
  title: 'Product title',
  rating: 'Star rating',
  price: 'Price',
  options: 'Variant picker',
  inventory: 'Inventory and SKU',
  quantity: 'Quantity selector',
  purchase: 'Buy buttons',
  description: 'Product description',
  tags: 'Product tags',
  delivery: 'Delivery information',
} as const;

export const productExtraBlocks = {
  reviews: 'Customer reviews',
  recommendations: 'You may also like',
} as const;

export type ProductInformationBlock = keyof typeof productInformationBlocks;
export type ProductExtraBlock = keyof typeof productExtraBlocks;
export type ProductBlockId = ProductInformationBlock | ProductExtraBlock;
export type ProductTemplateBlock = { id: ProductBlockId; enabled: boolean };

export const productInspectorLabels = {
  layout: 'Product layout',
  gallery: 'Product gallery',
  ...productInformationBlocks,
  ...productExtraBlocks,
} as const;

export type ProductInspectorTarget = keyof typeof productInspectorLabels;
export type ProductBlockStyle = {
  color?: string;
  background?: string;
  fontSize?: number;
  padding?: number;
  width?: number;
  alignment?: 'start' | 'center' | 'end';
  imageFit?: 'contain' | 'cover';
  imageRatio?: 'square' | 'portrait' | 'landscape';
};
export type ProductBlockStyles = Partial<Record<Exclude<ProductInspectorTarget, 'layout'>, ProductBlockStyle>>;

export function isProductInspectorTarget(value: unknown): value is ProductInspectorTarget {
  return typeof value === 'string' && Object.hasOwn(productInspectorLabels, value);
}

export type ProductReviews = {
  average: number | null;
  count: number;
  items: { id: string; title: string; body: string; rating: number }[];
};

export type RelatedProduct = { title: string; href: string; image?: string; price: string };

const defaultIds = [...Object.keys(productInformationBlocks), ...Object.keys(productExtraBlocks)] as ProductBlockId[];

export function productTemplateBlocks(settings?: ProductTemplateBlock[]) {
  const blocks = settings?.filter(block => defaultIds.includes(block.id)) ?? [];
  return [...blocks, ...defaultIds.filter(id => !blocks.some(block => block.id === id)).map(id => ({ id, enabled: true }))];
}
