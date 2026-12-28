import type { ThemeStudio } from '@snapshop/theme-contract';
import { CommerceSlot, type CommerceLayouts } from '@/components/storefront/commerce-slot';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { StorefrontCatalogGrid, resolveProductCardLayout, storefrontTagHandle } from '@/components/storefront/catalog-grid';
import { CatalogFilters, filterCatalogProducts } from '@/components/storefront/catalog-filters';
import { ShoppingBagProvider, ShoppingBagToggle } from '@/components/theme-demo/shopping-bag';
import { defaultStorefrontCartSettings, type StorefrontCartSettings } from '@/lib/storefront-cart';
import { defaultStorefrontAppearance, storefrontThemeClass, type StorefrontAppearance, type StorefrontDesign } from '@/lib/hyperion';
import { buildStorefrontBagProducts } from '@/lib/storefront-bag';
import { StoreNavigation } from '@/components/store-navigation';
import type { CanvasMenuItem } from '@/components/storefront/storefront-canvas';
import { resolveStoreNavigation } from '@/lib/store-navigation';
import { resolveCatalogFilterSettings } from '@/lib/catalog-filter-settings';
import { SharedStoreHeader } from '@/components/storefront/shared-store-header';
import { SharedStoreFooter } from '@/components/storefront/shared-store-footer';
import type { StorefrontSection } from '@/lib/storefront-sections';

interface Product {
  handle: string; title: string; description: string; vendor: string | null; product_type: string; tags: string[]; price_cents: string | null; image_id: string | null; image_alt: string | null; model_asset_id?: string | null;
  variants?: { id: string; title: string; price_cents: string; compare_at_price_cents: string | null; options: Record<string, string>; available: number }[];
}
<<<<<<< HEAD
interface StoreData { name: string; currency: string; navigation?: CanvasMenuItem[]; pages?: { handle: string; title: string }[]; policies?: { handle: string; title: string }[]; theme: { themeStudio?: ThemeStudio; wishlistAvailable?: boolean; commerceSections?: CommerceLayouts; appearance?: StorefrontAppearance; cartSettings?: StorefrontCartSettings; catalogFilters?: unknown; design?: StorefrontDesign; sharedThemeGroups?: boolean; sections?: StorefrontSection[] }; products: Product[]; collections: { id: string; title: string; handle: string; description: string; product_handles: string[]; image_url: string | null }[] }
=======
interface StoreData { name: string; currency: string; navigation?: CanvasMenuItem[]; pages?: { handle: string; title: string }[]; policies?: { handle: string; title: string }[]; theme: { commerceSections?: CommerceLayouts; appearance?: StorefrontAppearance; cartSettings?: StorefrontCartSettings; catalogFilters?: unknown; design?: StorefrontDesign; sharedThemeGroups?: boolean; sections?: StorefrontSection[] }; products: Product[]; collections: { id: string; title: string; handle: string; description: string; product_handles: string[]; image_url: string | null }[] }
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987

export default async function CollectionPage({ params, searchParams }: { params: Promise<{ slug: string; handle: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const [{ slug, handle }, query] = await Promise.all([params, searchParams]);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to load collection');
  const store: StoreData = await response.json();
  const collection = store.collections.find((item) => item.handle === handle);
  const tag = collection ? null : store.products.flatMap((product) => product.tags).find((item) => storefrontTagHandle(item) === handle);
  if (!collection && !tag) notFound();
  const collectionProducts = store.products.filter((product) => collection ? collection.product_handles.includes(product.handle) : product.tags.some((item) => item.toLowerCase() === tag!.toLowerCase())).map((product) => ({
    handle: product.handle, title: product.title, description: product.description, vendor: product.vendor, product_type: product.product_type, tags: product.tags,
    priceCents: product.price_cents === null ? null : Number(product.price_cents), imageId: product.image_id, imageAlt: product.image_alt, modelAssetId: product.model_asset_id, variants: product.variants,
  }));
  const result = filterCatalogProducts(collectionProducts, query);
  const base = `/shop/${encodeURIComponent(slug)}`;
  const filterSettings = resolveCatalogFilterSettings(store.theme.catalogFilters);
  const cartProducts = buildStorefrontBagProducts(slug, store.products);
  const navLinks = resolveStoreNavigation(store.navigation, base, [{ href: `${base}/products`, label: 'Shop' }, { href: `${base}/collections`, label: 'Collections' }, ...(store.pages ?? []).map((page) => ({ href: `${base}/pages/${encodeURIComponent(page.handle)}`, label: page.title }))]);
  return <ShoppingBagProvider storeSlug={slug} products={cartProducts} currency={store.currency.trim()} settings={{ ...defaultStorefrontCartSettings, ...store.theme.cartSettings }} themeClass={storefrontThemeClass(store.theme.design?.theme)}>
    <main className="min-h-screen bg-white px-5 py-10 md:px-8 md:py-14"><div className="mx-auto max-w-7xl">
      <SharedStoreHeader sharedGroups={store.theme.sharedThemeGroups} sections={store.theme.sections} storeName={store.name} pages={store.pages} menuItems={store.navigation} base={base} theme={store.theme.design?.theme ?? 'fashion-snapshop'} themeLayout={store.theme.design?.theme === 'fashion-snapshop' ? store.theme.design.layout : undefined} appearance={{ ...defaultStorefrontAppearance, ...store.theme.appearance }} /><Link href={`${base}/collections`} className="mb-6 inline-block text-sm underline">← All collections</Link>
<<<<<<< HEAD
    <CommerceSlot store={store} slug={slug} handle={handle} page="collection" sourceValues={{ 'collection.title': collection?.title ?? '' }} position="before"/>
      {collection?.image_url && <div className="mb-8 aspect-[2.4/1] overflow-hidden rounded-2xl bg-gray-100"><img src={collection.image_url} alt={collection.title} className="size-full object-cover"/></div>}<p className="text-xs font-semibold uppercase tracking-[.16em] text-gray-500">Collection</p><h1 className="mt-2 text-4xl font-semibold">{collection?.title ?? tag}</h1>{collection?.description && <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">{collection.description}</p>}<p className="mt-2 text-sm text-gray-500">{result.total} {result.total === 1 ? 'product' : 'products'}</p>
      <div className="ssc-catalog-layout mt-7" data-filter-layout={filterSettings.layout}><CatalogFilters items={collectionProducts} action={`${base}/collections/${encodeURIComponent(handle)}`} values={query} settings={filterSettings} /><StorefrontCatalogGrid slug={slug} currency={store.currency} products={result.items} layout={resolveProductCardLayout(store.theme.sections)} /></div>
      {result.pages > 1 && <nav className="mt-8 flex justify-center gap-2" aria-label="Collection pages">{Array.from({ length: result.pages }, (_, index) => index + 1).map((page) => { const params = new URLSearchParams(Object.entries(query).filter((entry): entry is [string, string] => Boolean(entry[1]))); params.set('page', String(page)); return <Link key={page} aria-current={page === result.page ? 'page' : undefined} href={`${base}/collections/${encodeURIComponent(handle)}?${params}`} className={`rounded-md border px-3 py-2 text-sm ${page === result.page ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-200'}`}>{page}</Link>; })}</nav>}
    <CommerceSlot store={store} slug={slug} handle={handle} page="collection" sourceValues={{ 'collection.title': collection?.title ?? '' }} position="after"/>
=======
    <CommerceSlot store={store} slug={slug} page="collection" sourceValues={{ 'collection.title': collection?.title ?? '' }} position="before"/>
      {collection?.image_url && <div className="mb-8 aspect-[2.4/1] overflow-hidden rounded-2xl bg-gray-100"><img src={collection.image_url} alt={collection.title} className="size-full object-cover"/></div>}<p className="text-xs font-semibold uppercase tracking-[.16em] text-gray-500">Collection</p><h1 className="mt-2 text-4xl font-semibold">{collection?.title ?? tag}</h1>{collection?.description && <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-600">{collection.description}</p>}<p className="mt-2 text-sm text-gray-500">{result.total} {result.total === 1 ? 'product' : 'products'}</p>
      <div className="ssc-catalog-layout mt-7" data-filter-layout={filterSettings.layout}><CatalogFilters items={collectionProducts} action={`${base}/collections/${encodeURIComponent(handle)}`} values={query} settings={filterSettings} /><StorefrontCatalogGrid slug={slug} currency={store.currency} products={result.items} layout={resolveProductCardLayout(store.theme.sections)} /></div>
      {result.pages > 1 && <nav className="mt-8 flex justify-center gap-2" aria-label="Collection pages">{Array.from({ length: result.pages }, (_, index) => index + 1).map((page) => { const params = new URLSearchParams(Object.entries(query).filter((entry): entry is [string, string] => Boolean(entry[1]))); params.set('page', String(page)); return <Link key={page} aria-current={page === result.page ? 'page' : undefined} href={`${base}/collections/${encodeURIComponent(handle)}?${params}`} className={`rounded-md border px-3 py-2 text-sm ${page === result.page ? 'border-gray-900 bg-gray-900 text-white' : 'border-gray-200'}`}>{page}</Link>; })}</nav>}
    <CommerceSlot store={store} slug={slug} page="collection" sourceValues={{ 'collection.title': collection?.title ?? '' }} position="after"/>
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
    </div></main><SharedStoreFooter sections={store.theme.sections} storeName={store.name} pages={store.pages} policies={store.policies} base={base} theme={store.theme.design?.theme ?? 'fashion-snapshop'} themeLayout={store.theme.design?.theme === 'fashion-snapshop' ? store.theme.design.layout : undefined} appearance={{ ...defaultStorefrontAppearance, ...store.theme.appearance }} />
  </ShoppingBagProvider>;
}
