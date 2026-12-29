import { PublicNativePage, type PublicStoreData } from '@/components/storefront/public-store-shell';
import { nativePagePresentation } from '@/components/storefront/commerce-slot';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StorefrontCatalogGrid } from '@/components/storefront/catalog-grid';
import { resolveProductCardLayout } from '@/lib/storefront-catalog';
import { CatalogFilters, filterCatalogProducts } from '@/components/storefront/catalog-filters';
import { resolveCatalogFilterSettings } from '@/lib/catalog-filter-settings';

interface StoreProduct {
  handle: string; title: string; description: string; vendor: string | null; product_type: string; tags: string[];
  price_cents: string | null; image_id: string | null; image_alt: string | null; model_asset_id?: string | null;
  variants?: { id: string; title: string; price_cents: string; compare_at_price_cents: string | null; options: Record<string, string>; available: number }[];
}

export default async function ProductListingPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to load products');
  const store: Omit<PublicStoreData, 'products'> & { products: StoreProduct[]; theme: { catalogFilters?: unknown } } = await response.json();
  const mapped = store.products.map((item) => ({ handle: item.handle, title: item.title, description: item.description, vendor: item.vendor, product_type: item.product_type, tags: item.tags, priceCents: item.price_cents === null ? null : Number(item.price_cents), imageId: item.image_id, imageAlt: item.image_alt, modelAssetId: item.model_asset_id, variants: item.variants }));
  const result = filterCatalogProducts(mapped, query);
  const base = `/shop/${encodeURIComponent(slug)}`;
  const filterSettings = resolveCatalogFilterSettings(store.theme.catalogFilters);
  return <PublicNativePage store={store} slug={slug} path="/products" title="Products">
    <main className="min-h-screen bg-white px-5 py-10 md:px-8 md:py-14"><div className="mx-auto max-w-7xl">

      <div className="ssc-catalog-heading mb-8 border-b border-gray-200 pb-6"><p className="text-xs font-semibold uppercase tracking-[.18em] text-gray-500">The store · New season</p><h1 className="mt-2 text-4xl font-semibold tracking-tight">Shop all styles</h1><p className="mt-2 text-sm text-gray-500">{result.total} {result.total === 1 ? 'piece' : 'pieces'} made for your next look.</p></div>
      <div className="ssc-catalog-layout" data-filter-layout={filterSettings.layout}><CatalogFilters items={mapped} action={`${base}/products`} values={query} settings={filterSettings} /><StorefrontCatalogGrid slug={slug} currency={store.currency} products={result.items} layout={nativePagePresentation(store.theme, '/products')?.cards ?? resolveProductCardLayout(store.theme.sections)} /></div>
      {result.pages > 1 && <nav className="mt-8 flex justify-center gap-2" aria-label="Product pages">{Array.from({ length: result.pages }, (_, index) => index + 1).map((page) => { const params = new URLSearchParams(Object.entries(query).filter((entry): entry is [string, string] => Boolean(entry[1]))); params.set('page', String(page)); return <Link key={page} aria-current={page === result.page ? 'page' : undefined} href={`${base}/products?${params}`} className={`rounded-md border px-3 py-2 text-sm ${page === result.page ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-200'}`}>{page}</Link>; })}</nav>}
    </div></main>
  </PublicNativePage>;
}
