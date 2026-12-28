import type { ThemeStudio } from '@snapshop/theme-contract';
import { CommerceSlot, type CommerceLayouts } from '@/components/storefront/commerce-slot';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { cache } from 'react';
import type { Metadata } from 'next';
import { ProductDetailClient, type StorefrontProductImage, type StorefrontVariant } from '@/components/storefront/product-detail-client';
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
<<<<<<< HEAD
  name: string; currency: string; navigation?: CanvasMenuItem[]; pages?: { handle: string; title: string }[]; policies?: { handle: string; title: string }[]; theme: { themeStudio?: ThemeStudio; wishlistAvailable?: boolean; commerceSections?: CommerceLayouts; appearance?: StorefrontAppearance; cartSettings?: StorefrontCartSettings; design?: StorefrontDesign; sharedThemeGroups?: boolean; sections?: StorefrontSection[] };
=======
  name: string; currency: string; navigation?: CanvasMenuItem[]; pages?: { handle: string; title: string }[]; policies?: { handle: string; title: string }[]; theme: { commerceSections?: CommerceLayouts; appearance?: StorefrontAppearance; cartSettings?: StorefrontCartSettings; design?: StorefrontDesign; sharedThemeGroups?: boolean; sections?: StorefrontSection[] };
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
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
  return <ShoppingBagProvider storeSlug={slug} products={cartProducts} currency={store.currency.trim()} settings={{ ...defaultStorefrontCartSettings, ...store.theme.cartSettings }} themeClass={storefrontThemeClass(theme)}>
    <main className={`ssc-product-detail ssc-product-detail-${theme} min-h-screen bg-white`}>
      <SharedStoreHeader sharedGroups={store.theme.sharedThemeGroups} sections={store.theme.sections} storeName={store.name} pages={store.pages} menuItems={store.navigation} base={base} theme={theme} themeLayout={store.theme.design?.theme === 'fashion-snapshop' ? store.theme.design.layout : undefined} appearance={{ ...defaultStorefrontAppearance, ...store.theme.appearance }} />
<<<<<<< HEAD
    <CommerceSlot store={store} slug={slug} handle={handle} page="product" sourceValues={{ 'product.title': product.title, 'product.image': product.image_id ? base + '/products/' + encodeURIComponent(handle) + '/image/' + encodeURIComponent(product.image_id) : '', 'product.price': product.price_cents === null ? '' : Number(product.price_cents) }} position="before"/>
      <div className="ssc-pdp-wrap"><ProductDetailClient translations={store.theme.themeStudio?.translations} slug={slug} handle={handle} currency={store.currency.trim()} theme={theme}
        product={{ title: product.title, description: product.description, vendor: product.vendor, product_type: product.product_type, price_cents: product.price_cents, image_id: product.image_id, image_alt: product.image_alt, images: product.images ?? [], video_url: product.video_asset_id ? `/api/storefront/${encodeURIComponent(slug)}/products/${encodeURIComponent(handle)}/assets/${encodeURIComponent(product.video_asset_id)}` : typeof product.seo?.videoUrl === 'string' ? product.seo.videoUrl : null, model_url: product.model_asset_id ? `/api/storefront/${encodeURIComponent(slug)}/products/${encodeURIComponent(handle)}/assets/${encodeURIComponent(product.model_asset_id)}` : typeof product.seo?.modelUrl === 'string' ? product.seo.modelUrl : null, tags: product.tags ?? [], variants: product.variants ?? [] }} ratings={ratingsSection ? { rating: String(ratingsSection.settings.rating ?? '4.9'), reviewCount: Number(ratingsSection.settings.reviewCount ?? 0), heading: String(ratingsSection.settings.heading ?? 'Product reviews'), items: String(ratingsSection.settings.items ?? '') } : undefined} /></div>
    <CommerceSlot store={store} slug={slug} handle={handle} page="product" sourceValues={{ 'product.title': product.title, 'product.image': product.image_id ? base + '/products/' + encodeURIComponent(handle) + '/image/' + encodeURIComponent(product.image_id) : '', 'product.price': product.price_cents === null ? '' : Number(product.price_cents) }} position="after"/>
=======
    <CommerceSlot store={store} slug={slug} page="product" sourceValues={{ 'product.title': product.title, 'product.image': product.image_id ? base + '/products/' + encodeURIComponent(handle) + '/image/' + encodeURIComponent(product.image_id) : '', 'product.price': product.price_cents === null ? '' : Number(product.price_cents) }} position="before"/>
      <div className="ssc-pdp-wrap"><ProductDetailClient slug={slug} handle={handle} currency={store.currency.trim()} theme={theme}
        product={{ title: product.title, description: product.description, vendor: product.vendor, product_type: product.product_type, price_cents: product.price_cents, image_id: product.image_id, image_alt: product.image_alt, images: product.images ?? [], video_url: product.video_asset_id ? `/api/storefront/${encodeURIComponent(slug)}/products/${encodeURIComponent(handle)}/assets/${encodeURIComponent(product.video_asset_id)}` : typeof product.seo?.videoUrl === 'string' ? product.seo.videoUrl : null, model_url: product.model_asset_id ? `/api/storefront/${encodeURIComponent(slug)}/products/${encodeURIComponent(handle)}/assets/${encodeURIComponent(product.model_asset_id)}` : typeof product.seo?.modelUrl === 'string' ? product.seo.modelUrl : null, tags: product.tags ?? [], variants: product.variants ?? [] }} ratings={ratingsSection ? { rating: String(ratingsSection.settings.rating ?? '4.9'), reviewCount: Number(ratingsSection.settings.reviewCount ?? 0), heading: String(ratingsSection.settings.heading ?? 'Product reviews'), items: String(ratingsSection.settings.items ?? '') } : undefined} /></div>
    <CommerceSlot store={store} slug={slug} page="product" sourceValues={{ 'product.title': product.title, 'product.image': product.image_id ? base + '/products/' + encodeURIComponent(handle) + '/image/' + encodeURIComponent(product.image_id) : '', 'product.price': product.price_cents === null ? '' : Number(product.price_cents) }} position="after"/>
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
    </main>
    <SharedStoreFooter sections={store.theme.sections} storeName={store.name} pages={store.pages} policies={store.policies} base={base} theme={theme} themeLayout={store.theme.design?.theme === 'fashion-snapshop' ? store.theme.design.layout : undefined} appearance={{ ...defaultStorefrontAppearance, ...store.theme.appearance }} />
  </ShoppingBagProvider>;
}
