import { notFound } from 'next/navigation';
import { CheckoutStep, type CheckoutPreferences } from '@/components/storefront/checkout-flow';
import type { StorefrontAppearance } from '@/lib/hyperion';

interface StoreCheckout { name: string; currency: string; theme?: { appearance?: StorefrontAppearance } }
export default async function CheckoutPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const [response, settingsResponse] = await Promise.all([
    fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}`, { cache: 'no-store' }),
    fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}/checkout-settings`, { cache: 'no-store' }),
  ]);
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to load checkout information.');
  if (!settingsResponse.ok) throw new Error('Unable to load checkout settings.');
  const [store, checkout] = await Promise.all([response.json() as Promise<StoreCheckout>, settingsResponse.json() as Promise<CheckoutPreferences>]);
  return <CheckoutStep slug={slug} storeName={store.name} currency={store.currency.trim()} checkout={checkout} themeAppearance={store.theme?.appearance} />;
}
