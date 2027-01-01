import { storefrontMetafieldValues } from '@/lib/theme-studio';
import { formatMoney } from '@/lib/format';
import type { ProductReviews } from '@/lib/product-template';
import { productPresentationForRender } from '@/themes/shared/product/template';
import { PagePresentationFrame } from '@/components/storefront/page-presentation';
import type { ThemeStudio } from '@snapshop/theme-contract';
import { CommerceSlot, nativePagePresentation, type CommerceLayouts } from '@/components/storefront/commerce-slot';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import type { Metadata } from 'next';
import { ProductDetailClient, type StorefrontProductImage, type StorefrontVariant } from '@/themes/shared/product/product-detail-client';
import { ShoppingBagProvider, ShoppingBagToggle } from '@/components/theme-demo/shopping-bag';
import { defaultStorefrontCartSettings, type StorefrontCartSettings } from '@/lib/storefront-cart';
import { defaultStorefrontAppearance, storefrontThemeClass, type StorefrontAppearance, type StorefrontDesign } from '@/lib/hyperion';
import { buildStorefrontBagProducts } from '@/lib/storefront-bag';
import { StoreNavigation } from '@/components/store-navigation';
import type { CanvasMenuItem } from '@/components/storefront/storefront-canvas';
import { resolveStoreNavigation } from '@/lib/store-navigation';
import { SharedStoreHeader } from '@/components/storefront/shared-store-header';
import { SharedStoreFooter } from '@/components/storefront/shared-store-footer';
import type { StorefrontSection } from '@/lib/storefront-sections';

interface PublicStore {
  name: string; currency: string; navigation?: CanvasMenuItem[]; pages?: { handle: string; title: string }[]; policies?: { handle: string; title: string }[]; theme: { themeStudio?: ThemeStudio; wishlistAvailable?: boolean; reviewsAvailable?: boolean; commerceSections?: CommerceLayouts; appearance?: StorefrontAppearance; cartSettings?: StorefrontCartSettings; design?: StorefrontDesign; sharedThemeGroups?: boolean; sections?: StorefrontSection[] };
  products: { id: string; handle: string; title: string; description: string; seo: Record<string,unknown>; video_asset_id?: string | null; model_asset_id?: string | null; vendor: string | null; product_type: 'physical' | 'digital'; tags: string[]; price_cents: string | null; image_id: string | null; image_alt: string | null; images: StorefrontProductImage[]; variants: StorefrontVariant[] }[];
}

const loadStore=cache(async(slug:string):Promise<PublicStore|null>=>{
  const apiUrl=process.env.NEXT_PUBLIC_API_URL??'http://localhost:4000';
  const response=await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}`,{cache:'no-store'});
  return response.ok?await response.json() as PublicStore:null;
});

export async function generateMetadata({params}:{params:Promise<{slug:string;handle:string}>}):Promise<Metadata>{
  const {slug,handle}=await params;const store=await loadStore(slug);const product=store?.products.find((item)=>item.handle===handle);
  if(!store||!product)return{};
  const title=product.title;const description=product.description;
  return {title,description:description||undefined,openGraph:{title,description:description||undefined,type:'website'}};
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string; handle: string }> }) {
  const { slug, handle } = await params;
  const store=await loadStore(slug);if(!store)notFound();
  const product = store.products.find((item) => item.handle === handle);
  if (!product) notFound();
  const base = `/shop/${encodeURIComponent(slug)}`;
  const theme = store.theme.design?.theme ?? 'default';
  const cartProducts = buildStorefrontBagProducts(slug, store.products);
  const ratingsSection = store.theme.sections?.find((section) => section.type === 'product-ratings' && section.enabled);
  const navLinks = resolveStoreNavigation(store.navigation, base, [{ href: `${base}/products`, label: 'Shop' }, { href: `${base}/collections`, label: 'Collections' }, ...(store.pages ?? []).map((page) => ({ href: `${base}/pages/${encodeURIComponent(page.handle)}`, label: page.title }))]);
  const presentation = nativePagePresentation(store.theme, `/products/${handle}`);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const reviewResponse = store.theme.reviewsAvailable
    ? await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}/products/${encodeURIComponent(handle)}/reviews`, { cache: 'no-store' }).catch(() => null)
    : null;
  const reviews = reviewResponse?.ok ? (await reviewResponse.json() as { reviews: ProductReviews | null }).reviews : null;
  const related = store.products.filter(item => item.id !== product.id).map(item => {
    const href = base + '/products/' + encodeURIComponent(item.handle);
    const variant = item.variants?.length === 1 ? item.variants[0] : undefined;
    const cartId = variant && variant.available > 0 ? item.handle + '::' + variant.id : undefined;
    return { title: item.title, href, cartId, image: item.image_id ? href + '/image/' + encodeURIComponent(item.image_id) : undefined,
      price: item.price_cents === null ? 'Price unavailable' : formatMoney(Number(item.price_cents), store.currency.trim()) };
  });
  return <ShoppingBagProvider storeSlug={slug} products={cartProducts} currency={store.currency.trim()} settings={{ ...defaultStorefrontCartSettings, ...store.theme.cartSettings }} themeClass={storefrontThemeClass(theme)}>
      <SharedStoreHeader sharedGroups={store.theme.sharedThemeGroups} sections={store.theme.sections} storeName={store.name} pages={store.pages} menuItems={store.navigation} base={base} theme={theme} themeLayout={store.theme.design?.theme === 'fashion-snapshop' ? store.theme.design.layout : undefined} appearance={{ ...defaultStorefrontAppearance, ...store.theme.appearance }} />
    <CommerceSlot store={store} slug={slug} handle={handle} page="product" sourceValues={{ 'product.title': product.title, 'product.image': product.image_id ? base + '/products/' + encodeURIComponent(handle) + '/image/' + encodeURIComponent(product.image_id) : '', 'product.price': product.price_cents === null ? '' : Number(product.price_cents) }} position="before"/>
    <PagePresentationFrame value={productPresentationForRender(presentation)} appearance={store.theme.appearance}>
      <main className={`ssc-product-detail ssc-product-detail-${theme} min-h-screen bg-white`}>
      <div className="ssc-pdp-wrap"><ProductDetailClient translations={store.theme.themeStudio?.translations} slug={slug} handle={handle} currency={store.currency.trim()} theme={theme}
        presentation={presentation} wishlistAvailable={store.theme.wishlistAvailable} sourceValues={storefrontMetafieldValues(store.theme.themeStudio, { product: handle })} reviews={reviews} related={related}
        product={{ title: product.title, description: product.description, vendor: product.vendor, product_type: product.product_type, price_cents: product.price_cents, image_id: product.image_id, image_alt: product.image_alt, images: product.images ?? [], video_url: product.video_asset_id ? `/api/storefront/${encodeURIComponent(slug)}/products/${encodeURIComponent(handle)}/assets/${encodeURIComponent(product.video_asset_id)}` : typeof product.seo?.videoUrl === 'string' ? product.seo.videoUrl : null, model_url: product.model_asset_id ? `/api/storefront/${encodeURIComponent(slug)}/products/${encodeURIComponent(handle)}/assets/${encodeURIComponent(product.model_asset_id)}` : typeof product.seo?.modelUrl === 'string' ? product.seo.modelUrl : null, tags: product.tags ?? [], variants: product.variants ?? [] }} ratings={ratingsSection ? { rating: String(ratingsSection.settings.rating ?? '4.9'), reviewCount: Number(ratingsSection.settings.reviewCount ?? 0), heading: String(ratingsSection.settings.heading ?? 'Product reviews'), items: String(ratingsSection.settings.items ?? '') } : undefined} /></div>
      </main>
    </PagePresentationFrame>
    <CommerceSlot store={store} slug={slug} handle={handle} page="product" sourceValues={{ 'product.title': product.title, 'product.image': product.image_id ? base + '/products/' + encodeURIComponent(handle) + '/image/' + encodeURIComponent(product.image_id) : '', 'product.price': product.price_cents === null ? '' : Number(product.price_cents) }} position="after"/>
    <SharedStoreFooter sections={store.theme.sections} storeName={store.name} pages={store.pages} policies={store.policies} base={base} theme={theme} themeLayout={store.theme.design?.theme === 'fashion-snapshop' ? store.theme.design.layout : undefined} appearance={{ ...defaultStorefrontAppearance, ...store.theme.appearance }} />
  </ShoppingBagProvider>;
}
