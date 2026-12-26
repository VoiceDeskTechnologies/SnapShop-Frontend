import type { ReactNode } from 'react';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ShoppingBagProvider, ShoppingBagToggle } from '@/components/theme-demo/shopping-bag';
import { defaultStorefrontCartSettings, type StorefrontCartSettings } from '@/lib/storefront-cart';
import { storefrontThemeClass, type StorefrontDesign } from '@/lib/hyperion';
import { buildStorefrontBagProducts } from '@/lib/storefront-bag';

export interface PublicStoreData {
  name: string; currency: string; theme: { cartSettings?: StorefrontCartSettings; design?: StorefrontDesign };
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
  return <ShoppingBagProvider storeSlug={slug} products={products} currency={store.currency.trim()} settings={{ ...defaultStorefrontCartSettings, ...store.theme.cartSettings }} themeClass={storefrontThemeClass(store.theme.design?.theme)}><header className="flex items-center justify-between border-b border-gray-200 px-6 py-5"><Link href={base} className="font-semibold">{store.name}</Link><ShoppingBagToggle /></header>{children}</ShoppingBagProvider>;
}
