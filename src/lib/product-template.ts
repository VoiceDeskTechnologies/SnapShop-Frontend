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
