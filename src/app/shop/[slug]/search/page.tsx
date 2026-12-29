import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StorefrontCatalogGrid } from '@/components/storefront/catalog-grid';
import { resolveProductCardLayout } from '@/lib/storefront-catalog';
import { ShoppingBagProvider, ShoppingBagToggle } from '@/components/theme-demo/shopping-bag';
import { defaultStorefrontCartSettings, type StorefrontCartSettings } from '@/lib/storefront-cart';
import { buildStorefrontBagProducts } from '@/lib/storefront-bag';
import type { StorefrontSection } from '@/lib/storefront-sections';

interface StoreData { currency: string; theme: { cartSettings?: StorefrontCartSettings; sections?: StorefrontSection[] }; products: { handle: string; title: string; description: string; tags: string[]; price_cents: string | null; image_id: string | null; image_alt: string | null; model_asset_id?: string | null; variants?: { id: string; title: string; price_cents: string; compare_at_price_cents: string | null; options: Record<string, string>; available: number }[] }[] }

export default async function StoreSearchPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ q?: string }> }) {
  const [{ slug }, { q = '' }] = await Promise.all([params, searchParams]);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to search this store');
  const store: StoreData = await response.json();
  const query = q.trim().slice(0, 120);
  const base = `/shop/${encodeURIComponent(slug)}`;
  const matches = query ? store.products.filter((item) => `${item.title} ${item.description} ${item.tags.join(' ')}`.toLowerCase().includes(query.toLowerCase())) : [];
  const products = matches.map((product) => ({ handle: product.handle, title: product.title, description: product.description, priceCents: product.price_cents === null ? null : Number(product.price_cents), imageId: product.image_id, imageAlt: product.image_alt, modelAssetId: product.model_asset_id, variants: product.variants }));
  const cartProducts = buildStorefrontBagProducts(slug, store.products);
  return <ShoppingBagProvider storeSlug={slug} products={cartProducts} currency={store.currency.trim()} settings={{ ...defaultStorefrontCartSettings, ...store.theme.cartSettings }}><main className="min-h-screen bg-white px-6 py-14"><div className="mx-auto max-w-6xl"><header className="mb-8 flex items-center justify-between"><Link href={base} className="text-sm underline">← Store home</Link><ShoppingBagToggle /></header><h1 className="mt-6 text-4xl font-semibold">Search</h1><form action={`${base}/search`} className="mt-6 flex max-w-xl gap-2"><input name="q" defaultValue={query} aria-label="Search products" placeholder="Search products" className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2" /><button className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white">Search</button></form><p className="my-7 text-sm text-gray-500">{query ? `${products.length} results for “${query}”` : 'Enter a search term.'}</p><StorefrontCatalogGrid slug={slug} currency={store.currency} products={products} layout={resolveProductCardLayout(store.theme.sections)} /></div></main></ShoppingBagProvider>;
}
