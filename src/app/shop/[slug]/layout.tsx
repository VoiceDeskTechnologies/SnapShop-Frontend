import { PublicNativePage, type PublicStoreData } from '@/components/storefront/public-store-shell';
import { StorefrontMissingPage } from '@/components/storefront/storefront-missing-page';
import { StorefrontMissingPageProvider } from '@/components/storefront/storefront-missing-context';
import type { ReactNode } from 'react';
import { TrackProductEntrance } from '@/components/storefront/product-back-link';
import { WishlistLauncher } from '@/components/storefront/storefront-wishlist';

export default async function ShopLayout({ children, params }: { children: ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const base = '/shop/' + encodeURIComponent(slug);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const store = await fetch(apiUrl + '/public/stores/' + encodeURIComponent(slug), { cache: 'no-store' })
    .then(async response => response.ok ? (await response.json() as PublicStoreData & { theme: { wishlistEmbed?: boolean } }) : undefined)
    .catch(() => undefined);
  const theme = store?.theme;
  const hasMissingTemplate = theme && (theme.pagePresentation?.['layout:missing']
    || theme.pageLayouts?.['layout:missing:before']?.length || theme.pageLayouts?.['layout:missing:after']?.length);
  const missing = store && hasMissingTemplate ? <PublicNativePage store={store} slug={slug} path="/preview-page-not-found" title="Page not found">
    <StorefrontMissingPage base={base} storeName={store.name}/>
  </PublicNativePage> : null;
  return <StorefrontMissingPageProvider fallback={missing}><TrackProductEntrance base={base}/>{children}{theme?.wishlistEmbed && <WishlistLauncher base={base}/>}</StorefrontMissingPageProvider>;
}
