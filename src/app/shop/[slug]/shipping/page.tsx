import { notFound } from 'next/navigation';
import { ShippingStep, type CheckoutCatalogProduct, type CheckoutPreferences } from '@/components/storefront/checkout-flow';
import type { StorefrontAppearance } from '@/lib/hyperion';

interface StoreCheckout { name: string; currency: string; country: string | null; theme?: { appearance?: StorefrontAppearance }; products: CheckoutCatalogProduct[] }
export default async function ShippingPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params; const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const [response, settingsResponse] = await Promise.all([
    fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}`, { cache: 'no-store' }),
    fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}/checkout-settings`, { cache: 'no-store' }),
  ]);
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to load shipping checkout.');
  if (!settingsResponse.ok) throw new Error('Unable to load checkout settings.');
  const [store, checkout] = await Promise.all([response.json() as Promise<StoreCheckout>, settingsResponse.json() as Promise<CheckoutPreferences>]);
  return <ShippingStep slug={slug} storeName={store.name} currency={store.currency.trim()} countryCode={store.country?.trim() ?? 'US'} checkout={checkout} products={store.products} themeAppearance={store.theme?.appearance} />;
}
