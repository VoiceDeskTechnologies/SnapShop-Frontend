import type { BagProduct } from '@/components/theme-demo/shopping-bag';

export interface StoreProductForBag {
  handle: string; title: string; vendor?: string | null; price_cents: string | null; variants?: {
    id: string; title: string; price_cents: string; available: number; options?: Record<string, string>;
  }[];
}

export function buildStorefrontBagProducts(slug: string, products: StoreProductForBag[]): BagProduct[] {
  return products.flatMap((product) => {
    const href = `/shop/${encodeURIComponent(slug)}/products/${encodeURIComponent(product.handle)}`;
    const legacy: BagProduct = { id: product.handle, title: product.title, vendor: product.vendor, priceCents: product.price_cents === null ? null : Number(product.price_cents), href, available: 99, legacy: true };
    const variants = (product.variants ?? []).map((variant) => ({
      id: `${product.handle}::${variant.id}`, title: product.title, vendor: product.vendor,
      variantTitle: variant.title !== 'Default' ? variant.title : Object.values(variant.options ?? {}).join(' / '),
      priceCents: Number(variant.price_cents), available: variant.available, href,
    }));
    return variants.length ? [legacy, ...variants] : [legacy];
  });
}
