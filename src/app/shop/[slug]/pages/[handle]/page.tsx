<<<<<<< HEAD
import type { ThemeStudio } from '@snapshop/theme-contract';
import { storefrontMetafieldValues } from '@/lib/theme-studio';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShoppingBagProvider } from '@/components/theme-demo/shopping-bag';
import { StorefrontCanvas, type CanvasMenuItem } from '@/components/storefront/storefront-canvas';
import { formatMoney } from '@/lib/format';
import { withSharedSections, type StorefrontSection } from '@/lib/storefront-sections';
import { defaultStorefrontCartSettings, type StorefrontCartSettings } from '@/lib/storefront-cart';
import { defaultStorefrontAppearance, type StorefrontAppearance } from '@/lib/hyperion';

export default async function PublicContentPage({ params }: { params: Promise<{ slug: string; handle: string }> }) {
  const { slug, handle } = await params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const [response, storefrontResponse] = await Promise.all([
    fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}/pages/${encodeURIComponent(handle)}`, { cache: 'no-store' }),
    fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}`, { cache: 'no-store' }),
  ]);
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to load page');
  const page: { store_name: string; title: string; body: string; sections: StorefrontSection[] | null } = await response.json();
  if (storefrontResponse.ok) {
    const store: { currency: string; navigation?: CanvasMenuItem[]; theme: { themeStudio?: ThemeStudio; wishlistAvailable?: boolean; sharedThemeGroups?: boolean; sections?: StorefrontSection[]; pageSections?: Record<string, StorefrontSection[]>; appearance?: StorefrontAppearance; design?: { theme: string; layout?: string }; cartSettings?: StorefrontCartSettings; heroImageId?: string; logoImageId?: string; logoImageAlt?: string }; products: { handle: string; title: string; price_cents: string | null; image_id: string | null; image_alt: string | null; tags: string[] }[]; pages: { handle: string; title: string }[]; policies: { handle: string; title: string }[]; contact: { email: string | null; phone: string | null; address: string | null } | null } = await storefrontResponse.json();
    const base = `/shop/${encodeURIComponent(slug)}`;
    const body: StorefrontSection = { id: 'page-content', type: 'rich-text', enabled: true, settings: { heading: page.title, text: page.body, align: 'left' } };
    const saved = store.theme.pageSections?.[handle] ?? page.sections;
    const layout = store.theme.sharedThemeGroups ? withSharedSections(saved ?? [body], store.theme.sections ?? []) : saved;
    if (layout) {
    const sections = layout.map((section) => {
      const logoUrl = section.settings.logoUrl;
      if (section.type === 'header' && store.theme.logoImageId) return { ...section, settings: { ...section.settings, logoUrl: `${base}/logo-image/${encodeURIComponent(store.theme.logoImageId)}`, logoAlt: store.theme.logoImageAlt || page.store_name } };
      if (section.type === 'header' && typeof logoUrl === 'string' && logoUrl.startsWith('/online-store/editor/logo-image/')) return { ...section, settings: { ...section.settings, logoUrl: `${base}/logo-image/${encodeURIComponent(logoUrl.split('/').at(-1) ?? '')}` } };
      const imageUrl = section.settings.imageUrl;
      if (typeof imageUrl === 'string' && imageUrl.startsWith('/online-store/editor/hero-image/')) return { ...section, settings: { ...section.settings, imageUrl: `${base}/hero-image/${encodeURIComponent(imageUrl.split('/').at(-1) ?? '')}` } };
      if (section.type === 'hero' && store.theme.heroImageId && !imageUrl) return { ...section, settings: { ...section.settings, imageUrl: `${base}/hero-image/${encodeURIComponent(store.theme.heroImageId)}` } };
      return section;
    });
    const products = store.products.map((product) => ({ id: product.handle, title: product.title, price: product.price_cents === null ? 'Price unavailable' : formatMoney(Number(product.price_cents), store.currency.trim()), priceCents: product.price_cents === null ? null : Number(product.price_cents), href: `${base}/products/${encodeURIComponent(product.handle)}`, image: product.image_id ? `${base}/products/${encodeURIComponent(product.handle)}/image/${encodeURIComponent(product.image_id)}` : undefined, imageAlt: product.image_alt ?? undefined, tags: product.tags }));
    return <ShoppingBagProvider storeSlug={slug} products={products.map((product) => ({ id: product.id, title: product.title, priceCents: product.priceCents, href: product.href }))} currency={store.currency.trim()} settings={{ ...defaultStorefrontCartSettings, ...store.theme.cartSettings }}>
      <StorefrontCanvas sections={sections} translations={store.theme.themeStudio?.translations} wishlistAvailable={store.theme.wishlistAvailable} sourceValues={{ ...storefrontMetafieldValues(store.theme.themeStudio, { page: handle }), 'page.title': page.title }} storeName={page.store_name} products={products} pages={store.pages} policies={store.policies} menuItems={store.navigation} contact={store.contact} base={base} theme="fashion-snapshop" themeLayout={store.theme.design?.theme === 'fashion-snapshop' ? store.theme.design.layout : 'bold-streetwear'} appearance={{ ...defaultStorefrontAppearance, ...store.theme.appearance }} />
    </ShoppingBagProvider>;
    }
  }
  return <main className="min-h-screen bg-white">
    <header className="border-b border-gray-200 px-6 py-5">
      <div className="mx-auto max-w-6xl font-semibold"><Link href={`/shop/${encodeURIComponent(slug)}`}>{page.store_name}</Link></div>
    </header>
    <article className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">{page.title}</h1>
      <div className="mt-6 whitespace-pre-wrap text-gray-700">{page.body}</div>
    </article>
  </main>;
}
=======
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShoppingBagProvider } from '@/components/theme-demo/shopping-bag';
import { StorefrontCanvas, type CanvasMenuItem } from '@/components/storefront/storefront-canvas';
import { formatMoney } from '@/lib/format';
import { withSharedSections, type StorefrontSection } from '@/lib/storefront-sections';
import { defaultStorefrontCartSettings, type StorefrontCartSettings } from '@/lib/storefront-cart';
import { defaultStorefrontAppearance, type StorefrontAppearance } from '@/lib/hyperion';

export default async function PublicContentPage({ params }: { params: Promise<{ slug: string; handle: string }> }) {
  const { slug, handle } = await params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const [response, storefrontResponse] = await Promise.all([
    fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}/pages/${encodeURIComponent(handle)}`, { cache: 'no-store' }),
    fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}`, { cache: 'no-store' }),
  ]);
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to load page');
  const page: { store_name: string; title: string; body: string; sections: StorefrontSection[] | null } = await response.json();
  if (storefrontResponse.ok) {
    const store: { currency: string; navigation?: CanvasMenuItem[]; theme: { sharedThemeGroups?: boolean; sections?: StorefrontSection[]; pageSections?: Record<string, StorefrontSection[]>; appearance?: StorefrontAppearance; design?: { theme: string; layout?: string }; cartSettings?: StorefrontCartSettings; heroImageId?: string; logoImageId?: string; logoImageAlt?: string }; products: { handle: string; title: string; price_cents: string | null; image_id: string | null; image_alt: string | null; tags: string[] }[]; pages: { handle: string; title: string }[]; policies: { handle: string; title: string }[]; contact: { email: string | null; phone: string | null; address: string | null } | null } = await storefrontResponse.json();
    const base = `/shop/${encodeURIComponent(slug)}`;
    const body: StorefrontSection = { id: 'page-content', type: 'rich-text', enabled: true, settings: { heading: page.title, text: page.body, align: 'left' } };
    const saved = store.theme.pageSections?.[handle] ?? page.sections;
    const layout = store.theme.sharedThemeGroups ? withSharedSections(saved ?? [body], store.theme.sections ?? []) : saved;
    if (layout) {
    const sections = layout.map((section) => {
      const logoUrl = section.settings.logoUrl;
      if (section.type === 'header' && store.theme.logoImageId) return { ...section, settings: { ...section.settings, logoUrl: `${base}/logo-image/${encodeURIComponent(store.theme.logoImageId)}`, logoAlt: store.theme.logoImageAlt || page.store_name } };
      if (section.type === 'header' && typeof logoUrl === 'string' && logoUrl.startsWith('/online-store/editor/logo-image/')) return { ...section, settings: { ...section.settings, logoUrl: `${base}/logo-image/${encodeURIComponent(logoUrl.split('/').at(-1) ?? '')}` } };
      const imageUrl = section.settings.imageUrl;
      if (typeof imageUrl === 'string' && imageUrl.startsWith('/online-store/editor/hero-image/')) return { ...section, settings: { ...section.settings, imageUrl: `${base}/hero-image/${encodeURIComponent(imageUrl.split('/').at(-1) ?? '')}` } };
      if (section.type === 'hero' && store.theme.heroImageId && !imageUrl) return { ...section, settings: { ...section.settings, imageUrl: `${base}/hero-image/${encodeURIComponent(store.theme.heroImageId)}` } };
      return section;
    });
    const products = store.products.map((product) => ({ id: product.handle, title: product.title, price: product.price_cents === null ? 'Price unavailable' : formatMoney(Number(product.price_cents), store.currency.trim()), priceCents: product.price_cents === null ? null : Number(product.price_cents), href: `${base}/products/${encodeURIComponent(product.handle)}`, image: product.image_id ? `${base}/products/${encodeURIComponent(product.handle)}/image/${encodeURIComponent(product.image_id)}` : undefined, imageAlt: product.image_alt ?? undefined, tags: product.tags }));
    return <ShoppingBagProvider storeSlug={slug} products={products.map((product) => ({ id: product.id, title: product.title, priceCents: product.priceCents, href: product.href }))} currency={store.currency.trim()} settings={{ ...defaultStorefrontCartSettings, ...store.theme.cartSettings }}>
      <StorefrontCanvas sections={sections} sourceValues={{ 'page.title': page.title }} storeName={page.store_name} products={products} pages={store.pages} policies={store.policies} menuItems={store.navigation} contact={store.contact} base={base} theme="fashion-snapshop" themeLayout={store.theme.design?.theme === 'fashion-snapshop' ? store.theme.design.layout : 'bold-streetwear'} appearance={{ ...defaultStorefrontAppearance, ...store.theme.appearance }} />
    </ShoppingBagProvider>;
    }
  }
  return <main className="min-h-screen bg-white">
    <header className="border-b border-gray-200 px-6 py-5">
      <div className="mx-auto max-w-6xl font-semibold"><Link href={`/shop/${encodeURIComponent(slug)}`}>{page.store_name}</Link></div>
    </header>
    <article className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">{page.title}</h1>
      <div className="mt-6 whitespace-pre-wrap text-gray-700">{page.body}</div>
    </article>
  </main>;
}
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
