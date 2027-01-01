'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { ArrowLeft, ArrowRight, ChevronRight, LockKeyhole, ShieldCheck } from 'lucide-react';
import { countries } from 'countries-list';
import { cartNoteKey, readCartNote } from '@/lib/storefront-cart';
import { formatMoney } from '@/lib/format';
import { trackStorefrontEvent } from '@/components/theme-demo/shopping-bag';
import { StripePaymentOption } from '@/components/storefront/stripe-payment-option';
import { ManualPaymentOption, type ManualOrderResult } from '@/components/storefront/manual-payment-option';
import { PaymentMethodIcons, type PaymentBrand } from '@/components/icons/icon-system';
import type { StorefrontAppearance } from '@/lib/hyperion';

interface Address { firstName: string; lastName: string; email: string; phone: string; address1: string; address2: string; company: string; city: string; region: string; county: string; postalCode: string; countryCode: string; marketingConsent: boolean }
interface CartLine { variantId?: string; productHandle?: string; quantity: number }
export interface CheckoutCatalogProduct { handle: string; title: string; price_cents: string | null; image_id: string | null; image_alt: string | null; variants: { id: string; title: string; price_cents: string; image_id?: string | null; image_alt?: string | null }[] }
interface Quote { currency: string; subtotalCents: number; discountCents: number; discountCode: string | null; shippingCents: number; taxCents: number; taxRatePercent: number; totalCents: number; shippingRates: { id: string; name: string; priceCents: number; deliveryEstimate: string }[]; selectedShippingRate: { id: string; name: string } | null; lines: { variantId: string; title: string; variantTitle: string; quantity: number; unitPriceCents: number }[] }
export interface CheckoutPreferences { contactMethod: 'email' | 'phone'; requireLastName: boolean; requireShippingAddress: boolean; companyField: boolean; orderNotes: boolean; marketingConsent: boolean; termsAcceptance: boolean; inventoryReservation: 'at_order' | 'at_payment'; accountRequirement: 'optional' | 'disabled'; termsPolicy: { handle: string; title: string } | null; appearance: { showLogo: boolean; logoImageId: string | null; logoAlt: string; logoWidth: number; logoPosition?: 'left' | 'center'; bannerUrl?: string; fieldStyle?: 'outline' | 'filled'; font?: 'theme' | 'sans' | 'serif'; background: string; panel: string; accent: string; text: string } }
interface CheckoutData { checkoutAttemptId?: string; address: Address; shippingRateId: string | null; cart: CartLine[]; discountCode?: string; orderNote?: string; termsAccepted?: boolean }
interface PayPalConfig { clientId: string; merchantId: string; currency: string; sdkUrl: string; clientToken: string | null; attributionId: string | null }
interface PayPalButtonInstance { render(selector: HTMLElement): Promise<void> }
interface PayPalField { render(selector: string): void }
interface PayPalCardFields { isEligible(): boolean; NameField(): PayPalField; NumberField(): PayPalField; ExpiryField(): PayPalField; CVVField(): PayPalField; submit(): Promise<void> }
interface PayPalNamespace { Buttons(options: Record<string, unknown>): PayPalButtonInstance; CardFields(options: Record<string, unknown>): PayPalCardFields }

const storageKey = (slug: string) => `snapshop-bag:${slug}`;
const checkoutKey = (slug: string) => `snapshop-checkout:${slug}`;
function clearServerCart(slug: string) {
  void fetch(`/api/storefront/${encodeURIComponent(slug)}/cart`, { method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items: [] }), credentials: 'same-origin' }).catch(() => {});
}
const storefrontCountries = Object.entries(countries).map(([code, country]) => ({ code, name: country.name })).sort((a,b) => a.name.localeCompare(b.name));
const emptyAddress = (countryCode: string): Address => ({ firstName: '', lastName: '', email: '', phone: '', address1: '', address2: '', company: '', city: '', region: '', county: '', postalCode: '', countryCode: countryCode || 'US', marketingConsent: false });

function readCart(slug: string): CartLine[] {
  try {
    const data = JSON.parse(localStorage.getItem(storageKey(slug)) ?? '{}') as Record<string, number>;
    return Object.entries(data).map(([id, quantity]) => {
      const separator = id.lastIndexOf('::');
      if (separator > 0) return { variantId: id.slice(separator + 2), quantity };
      return { productHandle: id, quantity };
    });
  } catch { return []; }
}

async function getQuote(slug: string, data: CheckoutData, discountCode = data.discountCode ?? ''): Promise<{ quote?: Quote; error?: string }> {
  const response = await fetch(`/api/storefront/${encodeURIComponent(slug)}/checkout/quote`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items: data.cart, address: data.address, shippingRateId: data.shippingRateId, discountCode, orderNote: data.orderNote ?? '', termsAccepted: data.termsAccepted ?? false }), cache: 'no-store' });
  const payload = await response.json().catch(() => ({}));
  return response.ok ? { quote: payload as Quote } : { error: typeof payload.error === 'string' ? payload.error : 'quote_failed' };
}

export function CheckoutHeader({ slug, storeName, step, checkout, previewLogo }: { slug: string; storeName: string; step: 'shipping' | 'checkout'; checkout: CheckoutPreferences; previewLogo?: string }) {
  const logo = checkout.appearance.showLogo ? previewLogo ??
    (checkout.appearance.logoImageId ? `/shop/${encodeURIComponent(slug)}/logo-image/${encodeURIComponent(checkout.appearance.logoImageId)}` : null) : null;
  const done = step === 'checkout';
  return <header className="border-b border-gray-200 pb-5">
    {checkout.appearance.bannerUrl && <Image src={checkout.appearance.bannerUrl} alt="" width={1200} height={240} unoptimized className="mb-5 h-28 w-full rounded-lg object-cover"/>}
    <div className={checkout.appearance.logoPosition === 'center' ? 'grid min-h-10 justify-items-center gap-2' : 'flex min-h-10 items-center justify-between gap-4'}>
      <Link href={`/shop/${encodeURIComponent(slug)}`} aria-label={`Return to ${storeName}`} className="flex min-w-0 items-center text-lg font-bold tracking-tight text-[#252522]">{logo ? <Image src={logo} alt={checkout.appearance.logoAlt || storeName} width={checkout.appearance.logoWidth} height={56} unoptimized className="max-h-14 max-w-full object-contain object-left"/> : storeName}</Link>
      <span className="shrink-0 text-xs text-gray-500"><LockKeyhole className="mr-1 inline size-3.5"/>Secure checkout</span>
    </div>
    <nav aria-label="Checkout progress" className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
      <Link href={`/shop/${encodeURIComponent(slug)}/cart`} className="text-gray-500 hover:underline">Cart</Link>
      <ChevronRight aria-hidden="true" className="size-3 shrink-0 text-gray-400"/>
      <span className="text-gray-500">Information</span>
      <ChevronRight aria-hidden="true" className="size-3 shrink-0 text-gray-400"/>
      <span aria-current={!done ? 'step' : undefined} style={!done ? { color: checkout.appearance.accent } : undefined} className={!done ? 'font-semibold' : 'text-gray-500'}>Shipping</span>
      <ChevronRight aria-hidden="true" className="size-3 shrink-0 text-gray-400"/>
      <span aria-current={done ? 'step' : undefined} style={done ? { color: checkout.appearance.accent } : undefined} className={done ? 'font-semibold' : 'text-gray-500'}>Payment</span>
    </nav>
  </header>;
}

export function ShippingSummary({ slug, currency, cart, products, quote, checkout }: { slug: string; currency: string; cart: CartLine[]; products: CheckoutCatalogProduct[]; quote: Quote | null; checkout: CheckoutPreferences }) {
  const lines = cart.flatMap((item) => {
    const product = item.variantId ? products.find((candidate) => candidate.variants.some((variant) => variant.id === item.variantId)) : products.find((candidate) => candidate.handle === item.productHandle);
    if (!product) return [];
    const variant = item.variantId ? product.variants.find((candidate) => candidate.id === item.variantId) : product.variants.length === 1 ? product.variants[0] : undefined;
    const cents = Number(variant?.price_cents ?? product.price_cents ?? 0);
    return [{ key: item.variantId ?? product.handle, product, variant, item, cents, imageId: variant?.image_id || product.image_id, imageAlt: variant?.image_alt || product.image_alt || product.title }];
  });
  const subtotal = quote?.subtotalCents ?? lines.reduce((sum, line) => sum + line.cents * line.item.quantity, 0);
  return <aside style={{ backgroundColor: checkout.appearance.panel }} className="h-fit rounded-2xl border border-[#ebe7e3] p-5 shadow-[0_8px_30px_rgba(40,30,20,.04)] sm:p-6">
    <h2 className="font-semibold">Order summary</h2>
    <div className="mt-4 divide-y divide-gray-200/70">{lines.map((line) => <div key={line.key} className="flex items-center gap-3 py-3 first:pt-0"><div className="relative size-14 shrink-0 overflow-hidden rounded-lg border border-gray-200 bg-white">{line.imageId && <Image src={`/shop/${encodeURIComponent(slug)}/products/${encodeURIComponent(line.product.handle)}/image/${encodeURIComponent(line.imageId)}`} alt={line.imageAlt} width={56} height={56} unoptimized className="size-full object-cover"/>}<span className="absolute -right-1 -top-1 grid size-5 place-items-center rounded-full bg-gray-600 text-[10px] font-semibold text-white">{line.item.quantity}</span></div><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{line.product.title}</p>{line.variant && line.variant.title !== 'Default' && <p className="mt-0.5 truncate text-xs text-gray-500">{line.variant.title}</p>}</div><span className="shrink-0 text-sm">{formatMoney(line.cents * line.item.quantity, currency)}</span></div>)}</div>
    <div className="mt-2 space-y-3 border-t border-gray-300/70 pt-4 text-sm"><div className="flex justify-between"><span className="text-gray-600">Subtotal</span><span>{formatMoney(subtotal, currency)}</span></div>{quote?.discountCents ? <div className="flex justify-between text-emerald-700"><span>Discount</span><span>?{formatMoney(quote.discountCents, currency)}</span></div> : null}<div className="flex justify-between"><span className="text-gray-600">Shipping</span><span className="text-right text-xs text-gray-500">{quote ? formatMoney(quote.shippingCents, currency) : 'Calculated at next step'}</span></div><div className="flex justify-between"><span className="text-gray-600">Tax</span><span>{quote ? formatMoney(quote.taxCents, currency) : 'Calculated at checkout'}</span></div><div className="flex justify-between border-t border-gray-300/70 pt-3 text-base font-semibold"><span>Total</span><span>{quote ? formatMoney(quote.totalCents, currency) : formatMoney(subtotal, currency)}</span></div></div>
  </aside>;
}

function Field({ label, name, required = false, type = 'text', autoComplete, className = '' }: { label: string; name: keyof Address; required?: boolean; type?: string; autoComplete?: string; className?: string }) {
  return <label className={`block text-sm font-medium text-[#373632] ${className}`}>{label}<input name={name} type={type} required={required} autoComplete={autoComplete} className="mt-1.5 block h-11 w-full rounded-lg border border-[#d9d5d1] bg-white px-3 text-sm outline-none transition focus:border-[#f18164] focus:ring-2 focus:ring-[#ffddd3]" /></label>;
}

export function ShippingStep({ slug, storeName, currency, countryCode, checkout, products, themeAppearance, preview }: { slug: string; storeName: string; currency: string; countryCode: string; checkout: CheckoutPreferences; products: CheckoutCatalogProduct[]; themeAppearance?: StorefrontAppearance; preview?: { cart: CartLine[]; logoUrl?: string; continueToPayment: () => void } }) {
  const router = useRouter(); const [storedCart, setCart] = useState<CartLine[]>([]); const [address, setAddress] = useState<Address>(() => emptyAddress(countryCode));
  const cart = preview?.cart ?? storedCart;
  const isPreview = Boolean(preview);
  const [rates, setRates] = useState<Quote['shippingRates']>([]); const [selected, setSelected] = useState(''); const [quote, setQuote] = useState<Quote | null>(null);
  const [error, setError] = useState(''); const [loading, setLoading] = useState(false); const [requiresShippingAddress, setRequiresShippingAddress] = useState(true);
  useEffect(() => { if (isPreview) return; const items = readCart(slug); setCart(items); if (!items.length) { setError('Your bag is empty. Add an item before checkout.'); return; } void fetch(`/api/storefront/${encodeURIComponent(slug)}/checkout/requirements`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items }), cache: 'no-store' }).then(async (response) => { const value = await response.json(); if (response.ok) setRequiresShippingAddress(Boolean(value.requiresShippingAddress)); else setError('We could not load checkout requirements. Refresh and try again.'); }).catch(() => setError('We could not load checkout requirements. Refresh and try again.')); }, [slug, isPreview]); // eslint-disable-line react-hooks/set-state-in-effect -- Initialize checkout from browser-owned cart and address requirements.
  async function continueToPayment(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (preview) { preview.continueToPayment(); return; }
    const values = Object.fromEntries(new FormData(event.currentTarget).entries()) as Record<string,string>;
    const nextAddress: Address = { ...emptyAddress(countryCode), ...values, marketingConsent: false } as Address;
    setAddress(nextAddress); setError(''); setLoading(true);
    const result = await getQuote(slug, { address: nextAddress, cart, shippingRateId: null });
    setLoading(false);
    if (!result.quote) { setRates([]); setQuote(null); setError(result.error === 'no_shipping_available' ? 'This store does not have an active delivery rate for that address.' : result.error === 'insufficient_inventory' ? 'One or more items no longer have enough stock.' : result.error === 'last_name_required' ? 'Enter your last name to continue.' : result.error === 'phone_required' ? 'Enter your phone number to continue.' : result.error === 'shipping_address_required' ? 'Enter your delivery address to continue.' : 'We could not calculate delivery. Check the details and try again.'); return; }
    setQuote(result.quote); setRates(result.quote.shippingRates); setSelected(result.quote.shippingRates[0]?.id ?? '');
  }
  function goToCheckout() {
    if (quote && (quote.shippingRates.length === 0 || selected)) {
      sessionStorage.setItem(checkoutKey(slug), JSON.stringify({ checkoutAttemptId: crypto.randomUUID?.(), address, shippingRateId: selected || null, cart, orderNote: checkout.orderNotes ? readCartNote(slug) : '', termsAccepted: false } satisfies CheckoutData));
      router.push(`/shop/${encodeURIComponent(slug)}/checkout`);
    }
  }
  return <main data-checkout-field-style={checkout.appearance.fieldStyle} data-storefront-typography="true" data-button-style={themeAppearance?.buttonStyle ?? 'solid'} style={{ backgroundColor: checkout.appearance.background, color: checkout.appearance.text, fontFamily: checkout.appearance.font === 'serif' ? 'Georgia, serif' : checkout.appearance.font === 'sans' ? 'Arial, sans-serif' : themeAppearance?.bodyFont === 'serif' ? "Georgia, 'Times New Roman', serif" : themeAppearance?.bodyFont === 'rounded' ? "'Trebuchet MS', Arial, sans-serif" : themeAppearance?.bodyFont === 'mono' ? "'Courier New', monospace" : 'Arial, Helvetica, sans-serif', fontSize: themeAppearance?.bodySize ?? 14, ['--ssc-checkout-heading-font' as string]: themeAppearance?.headingFont === 'serif' ? "Georgia, 'Times New Roman', serif" : themeAppearance?.headingFont === 'display' ? "Impact, 'Arial Narrow', sans-serif" : themeAppearance?.headingFont === 'grotesk' ? "'Arial Black', Arial, sans-serif" : themeAppearance?.headingFont === 'rounded' ? "'Trebuchet MS', Arial, sans-serif" : themeAppearance?.headingFont === 'mono' ? "'Courier New', monospace" : 'Arial, Helvetica, sans-serif', ['--ssc-custom-accent' as string]: checkout.appearance.accent, ['--ssc-custom-button-text' as string]: themeAppearance?.buttonTextColor ?? '#ffffff', ['--ssc-custom-button-radius' as string]: `${themeAppearance?.buttonRadius ?? 8}px` }} className="min-h-screen px-4 py-7 sm:px-6 sm:py-10">
    <div className="mx-auto max-w-6xl"><div className="mb-7"><Link href={`/shop/${encodeURIComponent(slug)}/cart`} className="inline-flex items-center gap-2 text-sm text-[#a84a32] hover:underline"><ArrowLeft className="size-4"/>Back to bag</Link></div>
      <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,.8fr)] lg:gap-14">
        <section><CheckoutHeader slug={slug} storeName={storeName} step="shipping" checkout={checkout} previewLogo={preview?.logoUrl}/><div className="mt-8"><p className="text-xs font-semibold uppercase tracking-[.16em]" style={{ color: checkout.appearance.accent }}>Shipping details</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Where should we send it?</h1><p className="mt-2 text-sm text-gray-500">{storeName} ? your details are used to prepare this order.</p>
          <form onSubmit={continueToPayment} className="mt-7 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2"><Field label="First name" name="firstName" required autoComplete="given-name"/><Field label="Last name" name="lastName" required={checkout.requireLastName} autoComplete="family-name"/></div>
            <div className="grid gap-4 sm:grid-cols-2"><Field label="Email address" name="email" type="email" required autoComplete="email"/><Field label={`Phone ${checkout.contactMethod === 'phone' ? '' : '(optional)'}`} name="phone" type="tel" required={checkout.contactMethod === 'phone'} autoComplete="tel"/></div>
            {(preview ? checkout.requireShippingAddress : requiresShippingAddress) && <div className="border-t border-[#e9e6e3] pt-5"><h2 className="mb-4 font-semibold">Delivery address</h2><div className="space-y-4">
              {checkout.companyField && <Field label="Company (optional)" name="company" autoComplete="organization"/>}
              <Field label="Address" name="address1" required autoComplete="address-line1"/><Field label="Apartment, suite, etc. (optional)" name="address2" autoComplete="address-line2"/>
              <div className="grid gap-4 sm:grid-cols-2"><Field label="City" name="city" required autoComplete="address-level2"/><Field label="State / parish / region" name="region" autoComplete="address-level1"/></div>
              {address.countryCode === 'US' && <Field label="County (if applicable)" name="county" autoComplete="address-level2"/>}
              <div className="grid gap-4 sm:grid-cols-2"><Field label="Postal code" name="postalCode" autoComplete="postal-code"/><label className="block text-sm font-medium text-[#373632]">Country / region<select name="countryCode" required defaultValue={countryCode || 'US'} autoComplete="country" className="mt-1.5 block h-11 w-full rounded-lg border border-[#d9d5d1] bg-white px-3 text-sm focus:border-[#f18164] focus:outline-none">{storefrontCountries.map((country)=><option key={country.code} value={country.code}>{country.name}</option>)}</select></label></div>
            </div></div>}
            {error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            {rates.length > 0 && <fieldset className="border-t border-[#e9e6e3] pt-5"><legend className="mb-3 font-semibold">Delivery method</legend><div className="space-y-2">{rates.map((rate) => <label key={rate.id} className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 ${selected === rate.id ? 'border-[#e67b60] bg-[#fff8f5]' : 'border-[#e2dfdc] bg-white'}`}><input type="radio" name="shippingRate" checked={selected === rate.id} onChange={() => setSelected(rate.id)} className="mt-1 accent-[#df7257]"/><span className="flex-1"><span className="block text-sm font-semibold">{rate.name}</span>{rate.deliveryEstimate && <span className="mt-1 block text-xs text-gray-500">{rate.deliveryEstimate}</span>}</span><span className="text-sm font-semibold">{rate.priceCents ? formatMoney(rate.priceCents,currency) : 'Free'}</span></label>)}</div></fieldset>}
            {!quote ? <button type="submit" disabled={loading || (!preview && cart.length === 0)} style={{ backgroundColor: checkout.appearance.accent }} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:cursor-wait disabled:opacity-60">{loading ? 'Checking delivery options?' : preview ? 'Preview payment step' : 'Find delivery options'}<ArrowRight className="size-4"/></button> : <button type="button" disabled={rates.length > 0 && !selected} onClick={goToCheckout} style={{ backgroundColor: checkout.appearance.accent }} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg px-5 text-sm font-semibold text-white shadow-sm transition hover:opacity-90 disabled:opacity-50">Continue to payment<ArrowRight className="size-4"/></button>}
            {quote && <button type="button" disabled={rates.length > 0 && !selected} onClick={goToCheckout} className="w-full rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-700">Review order total {formatMoney(quote.subtotalCents + (rates.find((r) => r.id === selected)?.priceCents ?? 0),currency)}</button>}
          </form>
        </div></section>
        <ShippingSummary slug={slug} currency={currency} cart={cart} products={products} quote={quote} checkout={checkout}/>
      </div>
    </div>
  </main>;
}

function usePayPal(slug: string, currency: string, data: CheckoutData | null, checkout: CheckoutPreferences, onPaid: (order: { orderId: string; orderNumber?: string }) => void) {
  const paypalRef = useRef<HTMLDivElement>(null); const cardRef = useRef<HTMLDivElement>(null);
  const [config, setConfig] = useState<PayPalConfig | null>(null); const [cardEligible, setCardEligible] = useState(false); const [cardOpen, setCardOpen] = useState(false);
  const [error, setError] = useState(''); const [loading, setLoading] = useState(true); const cardFieldsRef = useRef<PayPalCardFields | null>(null); const dataRef = useRef(data);
  useEffect(() => { dataRef.current = data; }, [data]);
  const capture = useCallback(async (paypalOrderId: string) => {
    const response = await fetch(`/api/storefront/${encodeURIComponent(slug)}/paypal/orders/${encodeURIComponent(paypalOrderId)}/capture`, { method: 'POST' });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.ok) throw new Error('Your payment could not be confirmed. Contact the store before trying again.');
    onPaid({ orderId: result.orderId, orderNumber: result.orderNumber });
  }, [slug, onPaid]);
  const createOrder = useCallback(async () => {
    const current = dataRef.current; if (!current) throw new Error('Checkout details are missing. Return to the shipping step.');
    if (checkout.termsAcceptance && !current.termsAccepted) throw new Error('Accept the store policies before continuing to payment.');
    const response = await fetch(`/api/storefront/${encodeURIComponent(slug)}/paypal/orders`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items: current.cart, address: current.address, shippingRateId: current.shippingRateId, discountCode: current.discountCode ?? '', orderNote: current.orderNote ?? '', termsAccepted: current.termsAccepted ?? false }) });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.id) throw new Error(result.error === 'paypal_unavailable' ? 'This store?s PayPal checkout is currently unavailable.' : result.error === 'terms_required' ? 'Accept the store policies before continuing to payment.' : 'Unable to start payment. Refresh your order and try again.');
    return result.id as string;
  }, [slug, checkout.termsAcceptance]);
  const hasCheckoutData = data !== null;
  useEffect(() => {
    if (!hasCheckoutData) { setLoading(false); return; } // eslint-disable-line react-hooks/set-state-in-effect -- Stop the provider loader when checkout data is absent.
    let live = true; let paypal: PayPalNamespace | undefined;
    const setup = async () => {
      try {
        const response = await fetch(`/api/storefront/${encodeURIComponent(slug)}/paypal`, { cache: 'no-store' });
        if (!response.ok) throw new Error('paypal_unavailable');
        const next = await response.json() as PayPalConfig; if (!live) return; setConfig(next);
        const scriptUrl = new URL(next.sdkUrl);
        scriptUrl.searchParams.set('client-id', next.clientId); scriptUrl.searchParams.set('merchant-id', next.merchantId);
        scriptUrl.searchParams.set('currency', next.currency || currency); scriptUrl.searchParams.set('intent', 'capture'); scriptUrl.searchParams.set('components', 'buttons,card-fields');
        let script = document.querySelector<HTMLScriptElement>('script[data-snapshop-paypal]');
        if (!script) { script = document.createElement('script'); script.dataset.snapshopPaypal = 'true'; script.src = scriptUrl.toString(); script.async = true; script.dataset.clientToken = next.clientToken ?? ''; if (next.attributionId) script.dataset.partnerAttributionId = next.attributionId; document.head.append(script); }
        const browserPayPal = (window as Window & { paypal?: PayPalNamespace }).paypal;
        if (!browserPayPal) await new Promise<void>((resolve, reject) => { script!.addEventListener('load', () => resolve(), { once: true }); script!.addEventListener('error', () => reject(new Error('PayPal checkout could not load.')), { once: true }); });
        paypal = (window as Window & { paypal?: PayPalNamespace }).paypal; if (!paypal || !live) throw new Error('PayPal checkout could not load.');
        const buttons = paypal.Buttons({ style: { layout: 'vertical', shape: 'rect', color: 'gold', label: 'paypal', height: 48 }, createOrder, onApprove: async (details: { orderID: string }) => { try { await capture(details.orderID); } catch (e) { if (live) setError(e instanceof Error ? e.message : 'Payment confirmation failed.'); } }, onError: () => { if (live) setError('PayPal could not complete the payment. Check your payment method and try again.'); } });
        if (paypalRef.current) await buttons.render(paypalRef.current);
        if (next.clientToken && paypal.CardFields) {
          const fields = paypal.CardFields({ createOrder, onApprove: async (details: { orderID: string }) => { try { await capture(details.orderID); } catch (e) { if (live) setError(e instanceof Error ? e.message : 'Payment confirmation failed.'); } }, onError: () => { if (live) setError('Card payment could not be completed. Check the card details and try again.'); } });
          if (fields.isEligible()) { cardFieldsRef.current = fields; if (live) setCardEligible(true); }
        }
      } catch (e) { if (live && e instanceof Error && e.message !== 'paypal_unavailable') setError(e.message); }
      finally { if (live) setLoading(false); }
    };
    void setup(); return () => { live = false; cardFieldsRef.current = null; };
  }, [capture, createOrder, currency, slug, hasCheckoutData]); // Payment setup only needs to run when checkout data becomes available; its callback reads the latest data through dataRef.
  useEffect(() => {
    if (!cardOpen || !cardEligible || !cardFieldsRef.current || !cardRef.current) return;
    const fields = cardFieldsRef.current;
    try { fields.NameField().render('#snap-paypal-card-name'); fields.NumberField().render('#snap-paypal-card-number'); fields.ExpiryField().render('#snap-paypal-card-expiry'); fields.CVVField().render('#snap-paypal-card-cvv'); }
    catch { setCardEligible(false); } // eslint-disable-line react-hooks/set-state-in-effect -- Reflect PayPal SDK field mount failures in the payment UI.
  }, [cardOpen, cardEligible]);
  return { paypalRef, cardRef, cardEligible, cardOpen, setCardOpen, error, loading, setError, cardFieldsRef, config };
}

function Summary({ quote, currency }: { quote: Quote | null; currency: string }) {
  if (!quote) return <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-500">Order totals will appear here after your address is confirmed.</div>;
  return <div className="space-y-3 text-sm"><div className="divide-y divide-gray-100">{quote.lines.map((line) => <div key={line.variantId} className="flex items-center justify-between gap-3 py-3"><span className="min-w-0"><span className="block truncate font-medium">{line.title}</span>{line.variantTitle !== 'Default' && <span className="text-xs text-gray-500">{line.variantTitle} ? Qty {line.quantity}</span>}{line.variantTitle === 'Default' && <span className="text-xs text-gray-500">Qty {line.quantity}</span>}</span><span className="whitespace-nowrap">{formatMoney(line.unitPriceCents * line.quantity,currency)}</span></div>)}</div><div className="space-y-2 border-t border-gray-100 pt-3"><div className="flex justify-between text-gray-600"><span>Subtotal</span><span>{formatMoney(quote.subtotalCents,currency)}</span></div>{quote.discountCents > 0 && <div className="flex justify-between text-emerald-700"><span>Discount {quote.discountCode && `(${quote.discountCode})`}</span><span>?{formatMoney(quote.discountCents,currency)}</span></div>}<div className="flex justify-between text-gray-600"><span>Shipping</span><span>{quote.shippingCents ? formatMoney(quote.shippingCents,currency) : 'Free'}</span></div><div className="flex justify-between text-gray-600"><span>Tax {quote.taxRatePercent ? `(${quote.taxRatePercent}%)` : ''}</span><span>{formatMoney(quote.taxCents,currency)}</span></div><div className="flex justify-between border-t border-gray-100 pt-3 text-base font-semibold"><span>Total</span><span>{formatMoney(quote.totalCents,currency)}</span></div></div></div>;
}

export function CheckoutStep({ slug, storeName, currency, checkout, themeAppearance }: { slug: string; storeName: string; currency: string; checkout: CheckoutPreferences; themeAppearance?: StorefrontAppearance }) {
  const [data, setData] = useState<CheckoutData | null>(null); const [quote, setQuote] = useState<Quote | null>(null); const [code, setCode] = useState(''); const [couponText, setCouponText] = useState('');
  const [quoteError, setQuoteError] = useState(''); const [paymentResult, setPaymentResult] = useState<{ orderId: string; orderNumber?: string } | null>(null); const [couponLoading,setCouponLoading]=useState(false);
  const [manualOrder, setManualOrder] = useState<ManualOrderResult | null>(null);
  const [stripeEnabled, setStripeEnabled] = useState(false);
  const dataRef = useRef(data);
  useEffect(() => { dataRef.current = data; }, [data]);
  const quoteKey = data ? JSON.stringify({ cart: data.cart, address: { ...data.address, marketingConsent: false }, shippingRateId: data.shippingRateId, discountCode: data.discountCode ?? '' }) : '';
  useEffect(() => { try { const stored = sessionStorage.getItem(checkoutKey(slug)); if (stored) setData(JSON.parse(stored) as CheckoutData); } catch { /* invalid checkout state */ } }, [slug]); // eslint-disable-line react-hooks/set-state-in-effect -- Restore the customer address and cart from the checkout session.
  useEffect(() => { const current = dataRef.current; if (!current || !quoteKey) return; void getQuote(slug, current).then((result) => { if (result.quote) setQuote(result.quote); else setQuoteError(result.error ?? 'quote_failed'); }); }, [quoteKey, slug]);
  const paid = useCallback((order: { orderId: string; orderNumber?: string }) => { trackStorefrontEvent(slug, 'order_placed', { orderNumber: Number(order.orderNumber) || undefined, path: '/checkout' }); localStorage.removeItem(storageKey(slug)); sessionStorage.removeItem(cartNoteKey(slug)); clearServerCart(slug); window.dispatchEvent(new Event('snapshop-bag-changed')); setPaymentResult(order); sessionStorage.removeItem(checkoutKey(slug)); }, [slug]);
  const placedManually = useCallback((order: ManualOrderResult) => { trackStorefrontEvent(slug, 'order_placed', { orderNumber: order.orderNumber, path: '/checkout' }); localStorage.removeItem(storageKey(slug)); sessionStorage.removeItem(cartNoteKey(slug)); clearServerCart(slug); window.dispatchEvent(new Event('snapshop-bag-changed')); sessionStorage.removeItem(checkoutKey(slug)); setManualOrder(order); }, [slug]);
  const stripeReady = useCallback(() => setStripeEnabled(true), []);
  const { paypalRef, cardRef, cardEligible, cardOpen, setCardOpen, error: paymentError, loading: paypalLoading, setError: setPaymentError, cardFieldsRef, config: paypalConfig } = usePayPal(slug, currency, data, checkout, paid);
  const enabledPaymentBrands: PaymentBrand[] = [...(stripeEnabled ? ['visa', 'mastercard', 'amex'] as const : []), ...(paypalConfig ? ['paypal'] as const : [])];
  function updateCheckoutData(update: Partial<CheckoutData>) {
    if (!data) return;
    const next = { ...data, ...update };
    setData(next);
    sessionStorage.setItem(checkoutKey(slug), JSON.stringify(next));
  }
  async function applyCode(event: React.FormEvent) { event.preventDefault(); if (!data) return; setCouponLoading(true); setQuoteError(''); const coupon = code.trim().toUpperCase(); const result = await getQuote(slug, data, coupon); setCouponLoading(false); if (!result.quote) { setQuoteError(result.error === 'discount_code_invalid' ? 'That discount code is invalid or no longer available.' : 'We could not update the total. Please try again.'); return; } const nextData = { ...data, discountCode: coupon }; setData(nextData); sessionStorage.setItem(checkoutKey(slug), JSON.stringify(nextData)); setQuote(result.quote); setCouponText(coupon); }
  if (paymentResult) return <main className="grid min-h-[70vh] place-items-center bg-[#f8f7f5] px-4 py-10"><section className="w-full max-w-lg rounded-2xl border border-[#e9e6e3] bg-white p-8 text-center shadow-sm"><span className="mx-auto grid size-14 place-items-center rounded-full bg-emerald-50 text-emerald-700"><ShieldCheck className="size-7"/></span><p className="mt-5 text-xs font-semibold uppercase tracking-[.16em] text-emerald-700">Payment confirmed</p><h1 className="mt-2 text-3xl font-semibold">Thank you for your order.</h1><p className="mt-3 text-sm text-gray-600">Your payment to {storeName} is complete. {paymentResult.orderNumber ? `Your order number is ${paymentResult.orderNumber}.` : 'Your order is confirmed.'}</p><Link href={`/shop/${encodeURIComponent(slug)}`} className="mt-7 inline-flex items-center justify-center rounded-lg bg-[#df7257] px-5 py-3 text-sm font-semibold text-white">Continue shopping</Link></section></main>;
  if (manualOrder) {
    const method = manualOrder.paymentMethod;
    return <main className="min-h-screen bg-[#f8f7f5] px-4 py-10 text-[#282723] sm:px-6"><section className="mx-auto max-w-2xl rounded-2xl border border-[#e9e6e3] bg-white p-6 shadow-sm sm:p-8"><span className="grid size-14 place-items-center rounded-full bg-amber-50 text-amber-700"><LockKeyhole className="size-7"/></span><p className="mt-5 text-xs font-semibold uppercase tracking-[.16em] text-amber-700">Order placed ? payment pending</p><h1 className="mt-2 text-3xl font-semibold">Complete your payment</h1><p className="mt-2 text-sm leading-6 text-gray-600">Order #{manualOrder.orderNumber} is reserved with {storeName}. Use the details below to send your payment. The store will confirm it after receiving the transfer.</p><div className="mt-6 rounded-xl border border-[#f1d5ca] bg-[#fff9f6] p-5"><div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold">{method.name}</h2><p className="mt-1 text-sm text-gray-600">{method.kind === 'bank_transfer' ? 'Bank transfer' : 'Custom payment'}</p></div><span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">Awaiting payment</span></div><dl className="mt-4 grid gap-x-6 gap-y-3 border-t border-[#f0ded6] pt-4 text-sm sm:grid-cols-2">{method.accountName && <div><dt className="text-xs text-gray-500">Account holder</dt><dd className="mt-1 font-semibold">{method.accountName}</dd></div>}{method.accountNumber && <div><dt className="text-xs text-gray-500">Account number</dt><dd className="mt-1 font-semibold">{method.accountNumber}</dd></div>}{method.branch && <div><dt className="text-xs text-gray-500">Branch</dt><dd className="mt-1 font-semibold">{method.branch}</dd></div>}{method.accountType && <div><dt className="text-xs text-gray-500">Account type</dt><dd className="mt-1 font-semibold">{method.accountType}</dd></div>}{method.routingCode && <div><dt className="text-xs text-gray-500">Routing / branch code</dt><dd className="mt-1 font-semibold">{method.routingCode}</dd></div>}<div><dt className="text-xs text-gray-500">Amount due</dt><dd className="mt-1 font-semibold">{formatMoney(quote?.totalCents ?? 0, currency)}</dd></div></dl>{method.instructions && <p className="mt-4 whitespace-pre-wrap border-t border-[#f0ded6] pt-4 text-sm leading-6 text-gray-700">{method.instructions}</p>}<p className="mt-4 rounded-lg bg-white p-3 text-sm font-medium text-gray-800">Use order #{manualOrder.orderNumber} as your transfer reference.</p></div><p className="mt-4 text-xs leading-5 text-gray-500">Your order stays unpaid until the store verifies the transfer. Keep your bank receipt in case the merchant needs it.</p><Link href={`/shop/${encodeURIComponent(slug)}`} className="mt-6 inline-flex items-center justify-center rounded-lg bg-[#df7257] px-5 py-3 text-sm font-semibold text-white">Continue shopping</Link></section></main>;
  }
  if (!data) return <main className="min-h-screen bg-[#f8f7f5] px-4 py-12"><div className="mx-auto max-w-xl rounded-2xl border bg-white p-8"><h1 className="text-2xl font-semibold">Shipping details needed</h1><p className="mt-2 text-sm text-gray-600">Continue from the shipping step so we can confirm delivery and your total.</p><Link href={`/shop/${encodeURIComponent(slug)}/shipping`} className="mt-5 inline-flex items-center gap-2 font-semibold text-[#b84d32]">Go to shipping <ArrowRight className="size-4"/></Link></div></main>;
  return <main data-checkout-field-style={checkout.appearance.fieldStyle} data-storefront-typography="true" data-button-style={themeAppearance?.buttonStyle ?? 'solid'} style={{ backgroundColor: checkout.appearance.background, color: checkout.appearance.text, fontFamily: checkout.appearance.font === 'serif' ? 'Georgia, serif' : checkout.appearance.font === 'sans' ? 'Arial, sans-serif' : themeAppearance?.bodyFont === 'serif' ? "Georgia, 'Times New Roman', serif" : themeAppearance?.bodyFont === 'rounded' ? "'Trebuchet MS', Arial, sans-serif" : themeAppearance?.bodyFont === 'mono' ? "'Courier New', monospace" : 'Arial, Helvetica, sans-serif', fontSize: themeAppearance?.bodySize ?? 14, ['--ssc-checkout-heading-font' as string]: themeAppearance?.headingFont === 'serif' ? "Georgia, 'Times New Roman', serif" : themeAppearance?.headingFont === 'display' ? "Impact, 'Arial Narrow', sans-serif" : themeAppearance?.headingFont === 'grotesk' ? "'Arial Black', Arial, sans-serif" : themeAppearance?.headingFont === 'rounded' ? "'Trebuchet MS', Arial, sans-serif" : themeAppearance?.headingFont === 'mono' ? "'Courier New', monospace" : 'Arial, Helvetica, sans-serif', ['--ssc-custom-accent' as string]: checkout.appearance.accent, ['--ssc-custom-button-text' as string]: themeAppearance?.buttonTextColor ?? '#ffffff', ['--ssc-custom-button-radius' as string]: `${themeAppearance?.buttonRadius ?? 8}px` }} className="min-h-screen px-4 py-7 sm:px-6 sm:py-10"><div className="mx-auto max-w-6xl"><div className="mb-7"><Link href={`/shop/${encodeURIComponent(slug)}/shipping`} style={{ color: checkout.appearance.accent }} className="inline-flex items-center gap-2 text-sm hover:underline"><ArrowLeft className="size-4"/>Shipping details</Link></div>
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(320px,.8fr)] lg:gap-14"><section><CheckoutHeader slug={slug} storeName={storeName} step="checkout" checkout={checkout}/><div className="mt-8"><p className="text-xs font-semibold uppercase tracking-[.16em]" style={{ color: checkout.appearance.accent }}>Payment</p><h1 className="mt-2 text-3xl font-semibold tracking-tight">Complete your order</h1><div className="mt-5 rounded-xl border border-[#ebe7e3] bg-white p-4 text-sm"><div className="flex justify-between gap-4"><span className="text-gray-500">Contact</span><span className="text-right font-medium">{checkout.contactMethod === 'phone' ? data.address.phone : data.address.email}</span></div>{data.address.address1 && <div className="mt-3 flex justify-between gap-4"><span className="text-gray-500">Ship to</span><span className="text-right font-medium">{data.address.address1}, {data.address.city}, {data.address.countryCode}</span></div>}</div>
      <section className="mt-6 rounded-2xl border border-[#ebe7e3] bg-white p-5 shadow-[0_8px_30px_rgba(40,30,20,.04)]"><h2 className="font-semibold">Choose a payment method</h2><p className="mt-1 text-xs text-gray-500">Your payment is securely processed for {storeName} by the provider you choose.</p>
        {checkout.orderNotes && <label className="mt-4 block text-sm font-medium text-gray-700">Order note <span className="font-normal text-gray-400">(optional)</span><textarea value={data.orderNote ?? ''} onChange={(event) => updateCheckoutData({ orderNote: event.target.value })} maxLength={2000} rows={3} placeholder="Add a note for the store" className="mt-1.5 block w-full rounded-lg border border-gray-300 px-3 py-2.5 text-sm outline-none focus:border-[#df7257] focus:ring-2 focus:ring-[#ffddd3]"/></label>}
        {checkout.marketingConsent && <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-sm text-gray-700"><input type="checkbox" checked={data.address.marketingConsent} onChange={(event) => updateCheckoutData({ address: { ...data.address, marketingConsent: event.target.checked } })} className="mt-0.5 size-4 accent-[#df7257]"/><span>Email me with news and special offers</span></label>}
        {checkout.termsAcceptance && <label className="mt-4 flex cursor-pointer items-start gap-2.5 text-sm text-gray-700"><input type="checkbox" required checked={Boolean(data.termsAccepted)} onChange={(event) => updateCheckoutData({ termsAccepted: event.target.checked })} className="mt-0.5 size-4 accent-[#df7257]"/><span>I agree to the store?s {checkout.termsPolicy ? <Link target="_blank" href={`/shop/${encodeURIComponent(slug)}/policies/${encodeURIComponent(checkout.termsPolicy.handle)}`} className="font-medium text-[#a84a32] underline">{checkout.termsPolicy.title}</Link> : <Link target="_blank" href={`/shop/${encodeURIComponent(slug)}/terms`} className="font-medium text-[#a84a32] underline">terms of service</Link>}.</span></label>}
        {quoteError && <p role="alert" className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{quoteError === 'paypal_unavailable' ? 'PayPal is not enabled for this store yet.' : 'We could not confirm your order totals. Return to shipping and review your address.'}</p>}
        {paypalLoading && <p className="mt-4 text-sm text-gray-500">Loading secure payment options?</p>}
        <div ref={paypalRef} className="mt-4 min-h-12"/>
        <StripePaymentOption slug={slug} data={data} checkout={checkout} currency={currency} totalCents={quote?.totalCents ?? null} onPaid={paid} onError={setPaymentError} onReady={stripeReady}/>
        <ManualPaymentOption slug={slug} data={data} checkout={checkout} currency={currency} totalCents={quote?.totalCents ?? null} onPlaced={placedManually} onError={setPaymentError}/>
        {cardEligible && <div className="mt-4 overflow-hidden rounded-xl border border-[#dedad6]"><button type="button" onClick={() => { setCardOpen(!cardOpen); setPaymentError(''); }} aria-expanded={cardOpen} className="flex min-h-12 w-full items-center justify-between bg-white px-4 text-left text-sm font-semibold hover:bg-gray-50"><span>Pay with debit or credit card</span><span aria-hidden>{cardOpen ? '?' : '+'}</span></button>{cardOpen && <div ref={cardRef} className="space-y-3 border-t border-gray-100 p-4"><label className="block text-xs font-medium text-gray-600">Name on card<div id="snap-paypal-card-name" className="mt-1 h-11 rounded-lg border border-gray-300 px-3"/></label><label className="block text-xs font-medium text-gray-600">Card number<div id="snap-paypal-card-number" className="mt-1 h-11 rounded-lg border border-gray-300 px-3"/></label><div className="grid grid-cols-2 gap-3"><label className="block text-xs font-medium text-gray-600">Expiration date<div id="snap-paypal-card-expiry" className="mt-1 h-11 rounded-lg border border-gray-300 px-3"/></label><label className="block text-xs font-medium text-gray-600">Security code<div id="snap-paypal-card-cvv" className="mt-1 h-11 rounded-lg border border-gray-300 px-3"/></label></div><button type="button" onClick={() => { void cardFieldsRef.current?.submit().catch(() => setPaymentError('Card details could not be processed. Please check them and try again.')); }} className="w-full rounded-lg bg-[#df7257] px-4 py-3 text-sm font-semibold text-white hover:bg-[#c85e45]">Pay {quote ? formatMoney(quote.totalCents,currency) : ''}</button></div>}</div>}
        {paymentError && <p role="alert" className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-800">{paymentError}</p>}
        {enabledPaymentBrands.length > 0 && <PaymentMethodIcons enabledBrands={enabledPaymentBrands} className="mt-4 flex flex-wrap justify-center gap-2"/>}
        <div className="mt-4 flex items-center justify-center gap-2 text-xs text-gray-500"><LockKeyhole className="size-3.5"/>Encrypted payment ? Card details are handled by your payment provider</div>
      </section></div></section>
      <aside style={{ backgroundColor: checkout.appearance.panel }} className="h-fit rounded-2xl border border-[#ebe7e3] p-5 shadow-[0_8px_30px_rgba(40,30,20,.04)] sm:p-6"><div className="flex items-center justify-between"><h2 className="font-semibold">Order summary</h2><span className="text-xs text-gray-500">{storeName}</span></div><div className="mt-4"><Summary quote={quote} currency={currency}/></div><form onSubmit={applyCode} className="mt-5 flex gap-2"><label htmlFor="discount-code" className="sr-only">Discount code</label><input id="discount-code" value={code} onChange={(e)=>setCode(e.target.value)} placeholder="Discount code" className="h-11 min-w-0 flex-1 rounded-lg border border-gray-300 px-3 text-sm focus:border-gray-500 focus:outline-none"/><button disabled={!code.trim() || couponLoading} className="rounded-lg border border-gray-300 bg-white px-4 text-sm font-semibold disabled:opacity-50">{couponLoading?'Applying?':couponText?'Update':'Apply'}</button></form>{quoteError && <p role="alert" className="mt-2 text-xs text-red-700">{quoteError==='discount_code_invalid'?'That discount code is invalid or has expired.':quoteError}</p>}<p className="mt-5 rounded-lg bg-white/80 p-3 text-xs leading-5 text-gray-600">Taxes and shipping are calculated from the store?s checkout settings and your delivery address.</p></aside>
    </div></div></main>;
}
