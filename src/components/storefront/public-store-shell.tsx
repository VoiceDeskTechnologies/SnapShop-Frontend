import type { ReactNode } from 'react';
import { notFound } from 'next/navigation';
import { ShoppingBagProvider } from '@/components/theme-demo/shopping-bag';
import { SharedStoreHeader } from './shared-store-header';
import { SharedStoreFooter } from './shared-store-footer';
import type { CanvasMenuItem } from './storefront-canvas';
import { defaultStorefrontCartSettings, type StorefrontCartSettings } from '@/lib/storefront-cart';
import { storefrontThemeClass, type StorefrontAppearance, type StorefrontDesign } from '@/lib/hyperion';
import type { StorefrontSection } from '@/lib/storefront-sections';
import { buildStorefrontBagProducts } from '@/lib/storefront-bag';

export interface PublicStoreData {
  name: string; currency: string;
  theme: { cartSettings?: StorefrontCartSettings; design?: StorefrontDesign; appearance?: StorefrontAppearance; sections?: StorefrontSection[]; sharedThemeGroups?: boolean; description?: string };
  navigation?: CanvasMenuItem[]; pages?: { handle: string; title: string }[]; policies?: { handle: string; title: string }[];
  contact?: { email: string | null; phone: string | null; address: string | null } | null;
  products: { handle: string; title: string; price_cents: string | null; variants?: { id: string; title: string; price_cents: string; available: number }[] }[];
}

export async function loadPublicStore(slug: string): Promise<PublicStoreData> {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to load this storefront');
  return response.json();
}

export function PublicStoreShell({ slug, store, children }: { slug: string; store: PublicStoreData; children: ReactNode }) {
  const base = `/shop/${encodeURIComponent(slug)}`;
  const products = buildStorefrontBagProducts(slug, store.products);
  const theme = store.theme.design?.theme;
  const shared = {
    storeName: store.name, base, theme, themeLayout: theme === 'fashion-snapshop' ? store.theme.design?.layout : undefined,
    appearance: store.theme.appearance, sections: store.theme.sections, pages: store.pages, menuItems: store.navigation,
  };
  return <ShoppingBagProvider storeSlug={slug} products={products} currency={store.currency.trim()} settings={{ ...defaultStorefrontCartSettings, ...store.theme.cartSettings }} themeClass={storefrontThemeClass(theme)}>
    <SharedStoreHeader {...shared} sharedGroups={store.theme.sharedThemeGroups}/>
    {children}
    <SharedStoreFooter {...shared} contact={store.contact} policies={store.policies}/>
  </ShoppingBagProvider>;
}
