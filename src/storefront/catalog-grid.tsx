'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Eye, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { ProductQuickView, type CanvasProduct } from './storefront-canvas';
import { ProductModelViewer } from './product-model-viewer';
import { useShoppingBag } from '@/components/theme-demo/shopping-bag';
import type { StorefrontSection } from '@/lib/storefront-sections';

export function resolveProductCardLayout(sections: StorefrontSection[] | undefined): 'standard' | 'editorial' | 'compact' | '3d' {
  const section = sections?.find((item) => item.enabled && (item.type === 'featured-products' || item.type === 'collection-grid'));
  const value = section?.settings.cardLayout;
  return value === 'editorial' || value === 'compact' || value === '3d' ? value : 'standard';
}

export interface CatalogCardProduct {
  handle: string; title: string; description?: string; priceCents: number | null;
  imageId: string | null; imageAlt?: string | null; modelAssetId?: string | null;
  variants?: { id: string; title: string; price_cents: string; compare_at_price_cents: string | null; options: Record<string, string>; available: number }[];
}

export function StorefrontCatalogGrid({ slug, currency, products, basePath, linkQuery = '', layout = 'standard' }: { slug: string; currency: string; products: CatalogCardProduct[]; basePath?: string; linkQuery?: string; layout?: 'standard' | 'editorial' | 'compact' | '3d' }) {
  const base = basePath ?? `/shop/${encodeURIComponent(slug)}`;
  const bag = useShoppingBag();
  const [quickView, setQuickView] = useState<CanvasProduct | null>(null);
  // Keep locale fixed so server HTML and the browser's first render use the same currency label.
  const money = (cents: number | null) => cents === null ? 'Price unavailable' : new Intl.NumberFormat('en', { style: 'currency', currency: currency.trim() }).format(cents / 100);
  return products.length ? <ul className={`ssc-catalog-grid ssc-products-${layout} grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4`}>
    {products.map((product) => {
      const href = `${base}/products/${encodeURIComponent(product.handle)}${linkQuery}`;
      const firstVariant = product.variants?.find((variant) => variant.available > 0) ?? product.variants?.[0];
      const image = product.imageId ? `${base}/products/${encodeURIComponent(product.handle)}/image/${encodeURIComponent(product.imageId)}` : undefined;
      const modelUrl = product.modelAssetId ? `/api/storefront/${encodeURIComponent(slug)}/products/${encodeURIComponent(product.handle)}/assets/${encodeURIComponent(product.modelAssetId)}` : undefined;
      const preview: CanvasProduct = { id: product.handle, title: product.title, price: money(product.priceCents), priceCents: product.priceCents, href, image, imageAlt: product.imageAlt ?? undefined, modelUrl, variants: product.variants?.map((variant) => ({ id: variant.id, title: variant.title, priceCents: Number(variant.price_cents), available: variant.available, options: variant.options })) };
      return <li key={product.handle} className="min-w-0">
        <div className={`ssc-product-image catalog-product-image${layout === '3d' && modelUrl ? ' ssc-product-image-3d' : ''}`}>{layout === '3d' && modelUrl ? <ProductModelViewer src={modelUrl} alt={`Interactive 3D model of ${product.title}`} /> : product.imageId && <Image src={image!} alt={product.imageAlt || product.title} fill unoptimized sizes="(max-width: 700px) 50vw, 25vw" className="object-cover" />}{!(layout === '3d' && modelUrl) && <Link href={href} className="ssc-product-image-link" aria-label={`View ${product.title}`} />}<button type="button" className="ssc-quick-view" aria-label={`Quick view ${product.title}`} onClick={() => setQuickView(preview)}><Eye size={19} /></button></div>
        <div className="mt-3 flex items-start justify-between gap-2"><Link href={href} className="text-sm font-medium hover:underline">{product.title}</Link><span className="shrink-0 text-xs">{money(product.priceCents)}</span></div>
        {bag && <button type="button" disabled={!firstVariant || firstVariant.available < 1 || product.priceCents === null} onClick={() => bag.update(firstVariant?.id ? `${product.handle}::${firstVariant.id}` : product.handle, 1)} className="ssc-quick-add"><ShoppingBag size={16} aria-hidden="true" /><span>Quick add</span></button>}
        {quickView?.id === product.handle && <ProductQuickView product={quickView} base={base} onClose={() => setQuickView(null)} />}
      </li>;
    })}
  </ul> : <p className="rounded-lg border border-dashed border-gray-300 p-10 text-center text-sm text-gray-500">No active products are available in this selection.</p>;
}

export function storefrontTagHandle(tag: string) {
  return tag.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100);
}
