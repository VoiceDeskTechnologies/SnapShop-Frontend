import type { ReactNode } from 'react';
import { WishlistLauncher } from '@/components/storefront/storefront-wishlist';

export default async function ShopLayout({ children, params }: { children: ReactNode; params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const base = '/shop/' + encodeURIComponent(slug);
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const theme = await fetch(apiUrl + '/public/stores/' + encodeURIComponent(slug), { cache: 'no-store' })
    .then(async response => response.ok ? (await response.json() as { theme?: { wishlistEmbed?: boolean } }).theme : undefined)
    .catch(() => undefined);
  return <>{children}{theme?.wishlistEmbed && <WishlistLauncher base={base}/>}</>;
}
