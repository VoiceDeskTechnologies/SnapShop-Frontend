import type { PageTheme } from '@/lib/storefront-page-layout';
import { PagePresentationFrame } from '@/components/storefront/page-presentation';
import { CommerceSlot, nativePagePresentation, type CommerceLayouts } from '@/components/storefront/commerce-slot';
import { notFound } from 'next/navigation';
import { CartPageView, ShoppingBagProvider } from '@/components/theme-demo/shopping-bag';
import { defaultStorefrontCartSettings, type StorefrontCartSettings } from '@/lib/storefront-cart';
import { storefrontThemeClass, type StorefrontDesign } from '@/lib/hyperion';
import { buildStorefrontBagProducts } from '@/lib/storefront-bag';
import { SharedStoreHeader } from '@/components/storefront/shared-store-header';
import { SharedStoreFooter } from '@/components/storefront/shared-store-footer';
import { defaultStorefrontAppearance, type StorefrontAppearance } from '@/lib/hyperion';
import type { StorefrontSection } from '@/lib/storefront-sections';
import type { CanvasMenuItem } from '@/components/storefront/storefront-canvas';

interface PublicCartStore {
  name: string; currency: string; navigation?: CanvasMenuItem[]; pages?: { handle: string; title: string }[]; policies?: { handle: string; title: string }[]; theme: PageTheme & { sharedThemeGroups?: boolean; sections?: StorefrontSection[]; appearance?: StorefrontAppearance; commerceSections?: CommerceLayouts; cartSettings?: StorefrontCartSettings; design?: StorefrontDesign };
  products: { handle: string; title: string; price_cents: string | null; variants?: { id: string; title: string; price_cents: string; available: number }[] }[];
}

export default async function PublicCartPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to load store cart');
  const store: PublicCartStore = await response.json(); const base = `/shop/${encodeURIComponent(slug)}`;
  const products = buildStorefrontBagProducts(slug, store.products);
  const appearance = { ...defaultStorefrontAppearance, ...store.theme.appearance };
  const themeLayout = store.theme.design?.theme === 'fashion-snapshop' ? store.theme.design.layout : undefined;
  const presentation = nativePagePresentation(store.theme, '/cart');
  return <ShoppingBagProvider storeSlug={slug} products={products} currency={store.currency.trim()} settings={{ ...defaultStorefrontCartSettings, ...store.theme.cartSettings }} themeClass={storefrontThemeClass(store.theme.design?.theme)}>
    <SharedStoreHeader sharedGroups={store.theme.sharedThemeGroups} sections={store.theme.sections} storeName={store.name} pages={store.pages} menuItems={store.navigation} base={base} theme={store.theme.design?.theme} themeLayout={themeLayout} appearance={appearance}/>
    <CommerceSlot store={store} slug={slug} page="cart" position="before"/>
    <PagePresentationFrame value={presentation} appearance={appearance}><CartPageView /></PagePresentationFrame>
    <CommerceSlot store={store} slug={slug} page="cart" position="after"/>
    {store.theme.sharedThemeGroups && <SharedStoreFooter sections={store.theme.sections} storeName={store.name} pages={store.pages} policies={store.policies} base={base} themeLayout={themeLayout} appearance={appearance}/>}
  </ShoppingBagProvider>;
}
