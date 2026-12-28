import { commerceSlots, type ThemeStudio } from '@snapshop/theme-contract';
import { commerceTemplateKey, storefrontMetafieldValues } from '@/lib/theme-studio';
import { formatMoney } from '@/lib/format';
import type { StorefrontAppearance, StorefrontDesign } from '@/lib/hyperion';
import type { StorefrontSection } from '@/lib/storefront-sections';
import type { StoreProductForBag } from '@/lib/storefront-bag';
import { StorefrontCanvas, type CanvasMenuItem } from './storefront-canvas';

export type CommerceLayouts = Partial<Record<string, StorefrontSection[]>>;
type Store = {
  name: string;
  navigation?: CanvasMenuItem[];
  pages?: { handle: string; title: string }[];
  currency: string;
  theme: { themeStudio?: ThemeStudio; wishlistAvailable?: boolean; commerceSections?: CommerceLayouts; design?: StorefrontDesign; appearance?: StorefrontAppearance };
  products: (StoreProductForBag & {
    tags?: string[]; vendor?: string | null; image_id?: string | null; image_alt?: string | null; model_asset_id?: string | null;
    product_type?: string;
  })[];
};

<<<<<<< HEAD
export function CommerceSlot({ store, slug, page, position, handle, sourceValues }: {
  store: Store; slug: string; page: 'product' | 'collection' | 'cart'; position: 'before' | 'after'; handle?: string; sourceValues?: Record<string, string | number | boolean>;
=======
export function CommerceSlot({ store, slug, page, position, sourceValues }: {
  store: Store; slug: string; page: 'product' | 'collection' | 'cart'; position: 'before' | 'after'; sourceValues?: Record<string, string | number | boolean>;
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
}) {
  const slot = commerceSlots.find(item => item.type === page && item.position === position)!;
  const selectedKey = commerceTemplateKey(store.theme.themeStudio, page, position, handle);
  const sections = (store.theme.commerceSections?.[selectedKey] ?? store.theme.commerceSections?.[slot.key])?.filter(section => section.enabled && slot.allowed.includes(section.type));
  if (!sections?.length) return null;
  const base = '/shop/' + encodeURIComponent(slug);
  const design = store.theme.design;
  const products = sections.some(section => ['featured-products', 'collection-grid'].includes(section.type))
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
  return <StorefrontCanvas embedded sections={sections} storeName={store.name} products={products} pages={store.pages ?? []} menuItems={store.navigation} policies={[]}
    base={base} theme={design?.theme} themeLayout={design && 'layout' in design ? design.layout : undefined}
<<<<<<< HEAD
    appearance={store.theme.appearance} wishlistAvailable={store.theme.wishlistAvailable} translations={store.theme.themeStudio?.translations} sourceValues={{ ...storefrontMetafieldValues(store.theme.themeStudio, handle && page !== 'cart' ? { [page]: handle } : {}), ...sourceValues }}/>;
=======
    appearance={store.theme.appearance} sourceValues={sourceValues}/>;
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
}
