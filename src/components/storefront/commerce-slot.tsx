import { commerceSlots, type ThemeStudio } from '@snapshop/theme-contract';
import { commerceTemplateKey, storefrontMetafieldValues } from '@/lib/theme-studio';
import { formatMoney } from '@/lib/format';
import type { StorefrontAppearance, StorefrontDesign } from '@/lib/hyperion';
import { sectionZone, type StorefrontSection } from '@/lib/storefront-sections';
import type { StoreProductForBag } from '@/lib/storefront-bag';
import { StorefrontCanvas, type CanvasMenuItem } from './storefront-canvas';

import { pageLayoutForPath, presentationKey, type PagePosition, type PageTheme } from '@/lib/storefront-page-layout';

export type CommerceLayouts = Partial<Record<string, StorefrontSection[]>>;
export type StoreWithTemplateSections = {
  name: string;
  navigation?: CanvasMenuItem[];
  pages?: { handle: string; title: string }[];
  currency: string;
  policies?: { handle: string; title: string }[];
  contact?: { email: string | null; phone: string | null; address: string | null } | null;
  collections?: { handle: string; title: string; description?: string; image_url?: string | null }[];
  theme: PageTheme & { themeStudio?: ThemeStudio; wishlistAvailable?: boolean; commerceSections?: CommerceLayouts; design?: StorefrontDesign; appearance?: StorefrontAppearance };
  products: (StoreProductForBag & {
    tags?: string[]; vendor?: string | null; image_id?: string | null; image_alt?: string | null; model_asset_id?: string | null;
    product_type?: string;
  })[];
};

export function CommerceSlot({ store, slug, page, position, handle, sourceValues }: {
  store: StoreWithTemplateSections; slug: string; page: 'product' | 'collection' | 'cart'; position: 'before' | 'after'; handle?: string; sourceValues?: Record<string, string | number | boolean>;
}) {
  const slot = commerceSlots.find(item => item.type === page && item.position === position)!;
  const selectedKey = commerceTemplateKey(store.theme.themeStudio, page, position, handle);
  const sections = (store.theme.commerceSections?.[selectedKey] ?? store.theme.commerceSections?.[slot.key])?.filter(section => section.enabled && slot.allowed.includes(section.type));
  return <StorefrontTemplateSections store={store} slug={slug} sections={sections} sourceValues={{ ...storefrontMetafieldValues(store.theme.themeStudio, handle && page !== 'cart' ? { [page]: handle } : {}), ...sourceValues }}/>;
}

export function NativePageSlot({ store, slug, path, position, title }: {
  store: StoreWithTemplateSections; slug: string; path: string; position: PagePosition; title?: string;
}) {
  const key = pageLayoutForPath(path, store.theme.themeStudio, position);
  return <StorefrontTemplateSections store={store} slug={slug} sections={store.theme.pageLayouts?.[key]}
    sourceValues={{ ...storefrontMetafieldValues(store.theme.themeStudio, {}), ...(title ? { 'page.title': title } : {}) }}/>;
}

export function nativePagePresentation(theme: PageTheme & { themeStudio?: ThemeStudio }, path: string) {
  const key = presentationKey(pageLayoutForPath(path, theme.themeStudio, 'before'));
  return theme.pagePresentation?.[key] ?? theme.pagePresentation?.[key.split(':custom:')[0]!];
}

function StorefrontTemplateSections({ store, slug, sections, sourceValues }: {
  store: StoreWithTemplateSections; slug: string; sections?: StorefrontSection[]; sourceValues?: Record<string, string | number | boolean>;
}) {
  const visible = sections?.filter(section => section.enabled && sectionZone(section) === 'template');
  if (!visible?.length) return null;
  const base = '/shop/' + encodeURIComponent(slug);
  const design = store.theme.design;
  const products = visible.some(section => ['featured-products', 'collection-grid'].includes(section.type))
    ? store.products.map(product => {
      const handle = encodeURIComponent(product.handle);
      const href = base + '/products/' + handle;
      return {
        id: product.handle, href, title: product.title, vendor: product.vendor, tags: product.tags,
        price: product.price_cents === null ? 'Price unavailable' : formatMoney(Number(product.price_cents), store.currency.trim()),
        priceCents: product.price_cents === null ? null : Number(product.price_cents),
        image: product.image_id ? href + '/image/' + encodeURIComponent(product.image_id) : undefined,
        imageAlt: product.image_alt ?? undefined,
        modelUrl: product.model_asset_id ? '/api/storefront/' + encodeURIComponent(slug) + '/products/' + handle + '/assets/' + encodeURIComponent(product.model_asset_id) : undefined,
        productType: product.product_type === 'digital' ? 'digital' as const : 'physical' as const,
        variants: product.variants?.map(variant => ({
          id: variant.id, title: variant.title, priceCents: Number(variant.price_cents),
          available: variant.available, options: variant.options,
        })),
      };
    }) : [];
  const mediaSections = visible.map(section => {
    const imageUrl = section.settings.imageUrl;
    return typeof imageUrl === 'string' && imageUrl.startsWith('/online-store/editor/hero-image/')
      ? { ...section, settings: { ...section.settings, imageUrl: base + '/hero-image/' + encodeURIComponent(imageUrl.split('/').at(-1) ?? '') } }
      : section;
  });
  const collections = store.collections?.map(collection => ({
    ...collection, image: collection.image_url ?? undefined,
  }));
  return <StorefrontCanvas embedded sections={mediaSections} storeName={store.name} products={products} pages={store.pages ?? []} menuItems={store.navigation} policies={store.policies ?? []} collections={collections} contact={store.contact}
    base={base} theme={design?.theme} themeLayout={design && 'layout' in design ? design.layout : undefined}
    appearance={store.theme.appearance} wishlistAvailable={store.theme.wishlistAvailable} translations={store.theme.themeStudio?.translations} sourceValues={sourceValues}/>;
}
