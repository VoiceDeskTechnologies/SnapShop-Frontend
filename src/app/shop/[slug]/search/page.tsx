import { PublicNativePage, type PublicStoreData } from '@/components/storefront/public-store-shell';
import { nativePagePresentation } from '@/components/storefront/commerce-slot';
import { ShoppingBagToggle } from '@/components/theme-demo/shopping-bag';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StorefrontCatalogGrid } from '@/components/storefront/catalog-grid';
import { resolveProductCardLayout } from '@/lib/storefront-catalog';


export default async function StoreSearchPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ q?: string }> }) {
  const [{ slug }, { q = '' }] = await Promise.all([params, searchParams]);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to search this store');
  const store: Omit<PublicStoreData, 'products'> & { products: (PublicStoreData['products'][number] & { description: string; tags: string[] })[] } = await response.json();
  const query = q.trim().slice(0, 120);
  const base = `/shop/${encodeURIComponent(slug)}`;
  const matches = query ? store.products.filter((item) => `${item.title} ${item.description} ${(item.tags ?? []).join(' ')}`.toLowerCase().includes(query.toLowerCase())) : [];
  const products = matches.map((product) => ({ handle: product.handle, title: product.title, description: product.description, priceCents: product.price_cents === null ? null : Number(product.price_cents), imageId: product.image_id ?? null, imageAlt: product.image_alt, modelAssetId: product.model_asset_id, variants: product.variants?.map(variant => ({ ...variant, compare_at_price_cents: null, options: variant.options ?? {} })) }));
  return <PublicNativePage store={store} slug={slug} path="/search" title="Search"><main className="min-h-screen bg-white px-6 py-14"><div className="mx-auto max-w-6xl"><header className="mb-8 flex items-center justify-between"><Link href={base} className="text-sm underline">← Store home</Link><ShoppingBagToggle /></header><h1 className="mt-6 text-4xl font-semibold">Search</h1><form action={`${base}/search`} className="mt-6 flex max-w-xl gap-2"><input name="q" defaultValue={query} aria-label="Search products" placeholder="Search products" className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2" /><button className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white">Search</button></form><p className="my-7 text-sm text-gray-500">{query ? `${products.length} results for “${query}”` : 'Enter a search term.'}</p><StorefrontCatalogGrid slug={slug} currency={store.currency} products={products} layout={nativePagePresentation(store.theme, '/search')?.cards ?? resolveProductCardLayout(store.theme.sections)} /></div></main></PublicNativePage>;
}
