import { checkoutPageColors } from '@/components/storefront/page-presentation';
import { nativePagePresentation } from '@/components/storefront/commerce-slot';
import { PublicNativePage, type PublicStoreData } from '@/components/storefront/public-store-shell';
import { notFound } from 'next/navigation';
import { CheckoutStep, type CheckoutPreferences } from '@/components/storefront/checkout-flow';
type StoreCheckout = PublicStoreData;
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
  const value = nativePagePresentation(store.theme, '/checkout');
  const preferences = { ...checkout, appearance: { ...checkout.appearance, ...checkoutPageColors(value, store.theme?.appearance) } };
  return <PublicNativePage slug={slug} store={store} path="/checkout" title="Checkout" chrome={false}>
    <CheckoutStep slug={slug} storeName={store.name} currency={store.currency.trim()} checkout={preferences} themeAppearance={store.theme?.appearance} />
  </PublicNativePage>;
}
