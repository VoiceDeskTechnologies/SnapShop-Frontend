export const productInformationBlocks = {
  browse: 'Continue shopping',
  vendor: 'Vendor',
  title: 'Product title',
  rating: 'Star rating',
  price: 'Price',
  options: 'Variant picker',
  sku: 'SKU / barcode',
  inventory: 'Inventory status',
  quantity: 'Quantity selector',
  purchase: 'Buy buttons',
  description: 'Product description',
  tags: 'Product tags',
  delivery: 'Delivery information',
  accordion: 'Collapsible row',
  badges: 'Trust badges',
  embed: 'Custom HTML',
} as const;

export const productExtraBlocks = {
  reviews: 'Customer reviews',
  recommendations: 'You may also like',
  recent: 'Recently viewed products',
  usp: 'Product highlights',
} as const;

export type ProductInformationBlock = keyof typeof productInformationBlocks;
export type ProductExtraBlock = keyof typeof productExtraBlocks;
export type ProductBlockId = ProductInformationBlock | ProductExtraBlock;
export type ProductTemplateBlock = { id: ProductBlockId; enabled: boolean; removed?: boolean };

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
  mode?: string;
  label?: string;
  body?: string;
  source?: string;
  icon?: string;
  accent?: string;
  secondary?: boolean;
  compact?: boolean;
  enabled?: boolean;
  count?: number;
  columns?: number;
  lineHeight?: number;
  swatches?: string;
  unavailable?: string;
  giftProduct?: string;
};
export type ProductBlockStyles = Partial<Record<Exclude<ProductInspectorTarget, 'layout'>, ProductBlockStyle>>;

export function isProductInspectorTarget(value: unknown): value is ProductInspectorTarget {
  return typeof value === 'string' && Object.hasOwn(productInspectorLabels, value);
}

export type ProductMediaLayout = {
  width?: '45' | '55' | '65';
  position?: 'left' | 'right';
  gallery?: 'stacked' | 'grid' | 'bottom' | 'left';
  mobile?: 'thumbnails' | 'hidden' | 'dots';
  zoom?: 'lightbox' | 'hover' | 'none';
  sticky?: boolean;
  paddingTop?: number;
  paddingBottom?: number;
};

export const productBlockDragType = 'application/x-kwikpages-product-block';
const optionalBlocks = new Set<ProductBlockId>(['accordion', 'badges', 'embed', 'recent', 'usp']);

export function productBlockGroup(id: ProductBlockId) {
  if (id === 'browse') return 'navigation';
  return Object.hasOwn(productExtraBlocks, id) ? 'section' : 'information';
}

export function isProductBlockId(value: unknown): value is ProductBlockId {
  return isProductInspectorTarget(value) && value !== 'layout' && value !== 'gallery';
}

export function moveProductBlock(blocks: ProductTemplateBlock[], from: ProductBlockId, to: ProductBlockId, after?: boolean) {
  if (from === to || productBlockGroup(from) !== productBlockGroup(to)) return blocks;
  const source = blocks.find(block => block.id === from && !block.removed);
  const target = blocks.find(block => block.id === to && !block.removed);
  if (!source || !target) return blocks;
  const insertAfter = after ?? blocks.indexOf(source) < blocks.indexOf(target);
  const next = blocks.filter(block => block !== source);
  next.splice(next.indexOf(target) + Number(insertAfter), 0, source);
  return next;
}

export type ProductReviews = {
  average: number | null;
  count: number;
  items: { id: string; title: string; body: string; rating: number }[];
};

export type RelatedProduct = { title: string; href: string; image?: string; price: string; cartId?: string };

const defaultIds = [...Object.keys(productInformationBlocks), ...Object.keys(productExtraBlocks)] as ProductBlockId[];

export function productTemplateBlocks(settings?: ProductTemplateBlock[]) {
  const blocks = settings?.filter(block => defaultIds.includes(block.id)) ?? [];
  const normalized: ProductTemplateBlock[] = [...blocks, ...defaultIds.filter(id => !blocks.some(block => block.id === id)).map(id => ({ id, enabled: true, ...(optionalBlocks.has(id) ? { removed: true } : {}) }))];
  // Preserve SKU visibility in drafts saved before inventory and SKU were split.
  if (blocks.length && !blocks.some(block => block.id === 'sku')) {
    const inventory = normalized.findIndex(block => block.id === 'inventory');
    const sku = normalized.splice(normalized.findIndex(block => block.id === 'sku'), 1)[0]!;
    normalized.splice(inventory, 0, { ...sku, enabled: normalized[inventory]?.enabled ?? true });
  }
  return normalized;
}
