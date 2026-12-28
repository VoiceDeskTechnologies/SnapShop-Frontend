import type { ThemeStudio } from '@snapshop/theme-contract';
import { storefrontMetafieldValues } from '@/lib/theme-studio';
import { notFound } from 'next/navigation';
import { formatMoney } from '@/lib/format';
import { ShoppingBagProvider } from '@/components/theme-demo/shopping-bag';
import { StorefrontCanvas, type CanvasMenuItem } from '@/components/storefront/storefront-canvas';
import { defaultStorefrontAppearance, storefrontThemeClass, type StorefrontAppearance, type StorefrontDesign } from '@/lib/hyperion';
import type { StorefrontSection } from '@/lib/storefront-sections';
import { createFashionThemeSections } from '@/lib/storefront-sections';
import { defaultStorefrontCartSettings, type StorefrontCartSettings } from '@/lib/storefront-cart';
import { buildStorefrontBagProducts } from '@/lib/storefront-bag';

interface Storefront {
  name: string;
  currency: string;
  navigation?: CanvasMenuItem[];
<<<<<<< HEAD
  theme: { themeStudio?: ThemeStudio; wishlistAvailable?: boolean; headline: string; description: string; design?: StorefrontDesign; appearance?: StorefrontAppearance; cartSettings?: StorefrontCartSettings; heroImageId?: string; heroImageAlt?: string; logoImageId?: string; logoImageAlt?: string; announcement?: { text: string; motion: 'still' | 'scroll' }; sections?: StorefrontSection[] };
=======
  theme: { headline: string; description: string; design?: StorefrontDesign; appearance?: StorefrontAppearance; cartSettings?: StorefrontCartSettings; heroImageId?: string; heroImageAlt?: string; logoImageId?: string; logoImageAlt?: string; announcement?: { text: string; motion: 'still' | 'scroll' }; sections?: StorefrontSection[] };
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
  products: { handle: string; title: string; vendor?: string | null; product_type: 'physical' | 'digital'; price_cents: string | null; image_id: string | null; image_alt: string | null; model_asset_id?: string | null; tags: string[]; variants?: { id: string; title: string; price_cents: string; available: number; options?: Record<string, string> }[] }[];
  collections?: { handle: string; title: string; image_url?: string | null }[];
  pages: { handle: string; title: string }[];
  policies: { handle: string; title: string }[];
  contact: { email: string | null; phone: string | null; address: string | null } | null;
  custom_html: string | null;
}

export default async function StorefrontPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to load storefront');
  const store: Storefront = await response.json();
  const base = `/shop/${encodeURIComponent(slug)}`;
  if (store.custom_html !== null) return <main dangerouslySetInnerHTML={{ __html: store.custom_html }} />;

  const sourceSections = store.theme.sections ?? createFashionThemeSections(
    store.theme.headline,
    store.theme.description,
    store.theme.design?.theme === 'fashion-snapshop' ? store.theme.design.layout : 'bold-streetwear',
    store.theme.announcement,
  );
  const sections = sourceSections.map((section) => {
    const logoUrl = section.settings.logoUrl;
    if (section.type === 'header' && store.theme.logoImageId) {
      section = { ...section, settings: { ...section.settings, logoUrl: `${base}/logo-image/${encodeURIComponent(store.theme.logoImageId)}`, logoAlt: store.theme.logoImageAlt || store.name } };
    } else if (section.type === 'header' && typeof logoUrl === 'string' && logoUrl.startsWith('/online-store/editor/logo-image/')) {
      section = { ...section, settings: { ...section.settings, logoUrl: `${base}/logo-image/${encodeURIComponent(logoUrl.split('/').at(-1) ?? '')}` } };
    }
    const imageUrl = section.settings.imageUrl;
    if (typeof imageUrl === 'string' && imageUrl.startsWith('/online-store/editor/hero-image/')) {
      const imageId = imageUrl.split('/').at(-1);
      return { ...section, settings: { ...section.settings, imageUrl: `${base}/hero-image/${encodeURIComponent(imageId ?? '')}` } };
    }
    if (section.type === 'hero' && store.theme.heroImageId && !imageUrl) return { ...section, settings: { ...section.settings, imageUrl: `${base}/hero-image/${encodeURIComponent(store.theme.heroImageId)}` } };
    return section;
  });
  const products = store.products.map((product) => ({
    id: product.handle,
    title: product.title,
    vendor: product.vendor,
    price: product.price_cents === null ? 'Price unavailable' : formatMoney(Number(product.price_cents), store.currency.trim()),
    priceCents: product.price_cents === null ? null : Number(product.price_cents),
    href: `${base}/products/${encodeURIComponent(product.handle)}`,
    image: product.image_id ? `${base}/products/${encodeURIComponent(product.handle)}/image/${encodeURIComponent(product.image_id)}` : undefined,
    imageAlt: product.image_alt ?? undefined,
    modelUrl: product.model_asset_id ? `/api/storefront/${encodeURIComponent(slug)}/products/${encodeURIComponent(product.handle)}/assets/${encodeURIComponent(product.model_asset_id)}` : undefined,
    tags: product.tags,
    productType: product.product_type,
    variants: product.variants?.map((variant) => ({ id: variant.id, title: variant.title, priceCents: Number(variant.price_cents), available: variant.available, options: variant.options })),
  }));

  return <ShoppingBagProvider storeSlug={slug} products={buildStorefrontBagProducts(slug, store.products)} currency={store.currency.trim()} settings={{ ...defaultStorefrontCartSettings, ...store.theme.cartSettings }} themeClass={storefrontThemeClass(store.theme.design?.theme)}>
<<<<<<< HEAD
    <StorefrontCanvas translations={store.theme.themeStudio?.translations} wishlistAvailable={store.theme.wishlistAvailable} sourceValues={storefrontMetafieldValues(store.theme.themeStudio, {})} sections={sections} storeName={store.name} products={products} collections={store.collections?.map(item => ({ handle: item.handle, title: item.title, image: item.image_url ?? undefined }))} pages={store.pages} policies={store.policies} menuItems={store.navigation} contact={store.contact} base={base} theme="fashion-snapshop" themeLayout={store.theme.design?.theme === 'fashion-snapshop' ? store.theme.design.layout : 'bold-streetwear'} appearance={{ ...defaultStorefrontAppearance, ...store.theme.appearance }} />
=======
    <StorefrontCanvas sections={sections} storeName={store.name} products={products} collections={store.collections?.map(item => ({ handle: item.handle, title: item.title, image: item.image_url ?? undefined }))} pages={store.pages} policies={store.policies} menuItems={store.navigation} contact={store.contact} base={base} theme="fashion-snapshop" themeLayout={store.theme.design?.theme === 'fashion-snapshop' ? store.theme.design.layout : 'bold-streetwear'} appearance={{ ...defaultStorefrontAppearance, ...store.theme.appearance }} />
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
  </ShoppingBagProvider>;
}
