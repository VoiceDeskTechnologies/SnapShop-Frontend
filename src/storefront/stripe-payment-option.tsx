'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Elements, PaymentElement, useElements, useStripe } from '@stripe/react-stripe-js';
import { loadStripe } from '@stripe/stripe-js';
import { CreditCard, LockKeyhole, LoaderCircle } from 'lucide-react';
import { formatMoney } from '@/lib/format';

interface CheckoutData { address: object; shippingRateId: string | null; cart: { variantId?: string; productHandle?: string; quantity: number }[]; discountCode?: string; orderNote?: string; termsAccepted?: boolean }
interface CheckoutPreferences { termsAcceptance: boolean }
interface Props { slug: string; data: CheckoutData; checkout: CheckoutPreferences; currency: string; totalCents: number | null; onPaid: (order: { orderId: string; orderNumber?: string }) => void; onError: (message: string) => void; onReady?: () => void }
interface StripeSetup { publishableKey: string; accountId: string; currency: string }
interface Intent { clientSecret: string; paymentId: string; publishableKey: string; accountId: string }

export function StripePaymentOption({ slug, data, checkout, currency, totalCents, onPaid, onError, onReady }: Props) {
  const [setup, setSetup] = useState<StripeSetup | null>(null);
  const [intent, setIntent] = useState<Intent | null>(null);
  const [busy, setBusy] = useState(false);
  const [hidden, setHidden] = useState(false);
  const stripePromise = useMemo(() => intent ? loadStripe(intent.publishableKey, { stripeAccount: intent.accountId }) : null, [intent]);

  const confirmPaid = useCallback(async (paymentId: string) => {
    const response = await fetch(`/api/storefront/${encodeURIComponent(slug)}/stripe/payment-intents/${encodeURIComponent(paymentId)}/confirm`, { method: 'POST' });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.ok) throw new Error('Stripe has not confirmed this payment yet. Check your card and try again.');
    window.history.replaceState({}, '', window.location.pathname);
    onPaid({ orderId: result.orderId, orderNumber: result.orderNumber });
  }, [onPaid, slug]);

  useEffect(() => {
    let live = true;
    void fetch(`/api/storefront/${encodeURIComponent(slug)}/stripe`, { cache: 'no-store' }).then(async (response) => {
      if (!response.ok) throw new Error('Stripe card payments are currently unavailable.');
      const value = await response.json() as StripeSetup;
      if (live) { setSetup(value); onReady?.(); }
    }).catch(() => { if (live) setHidden(true); });
    const paymentId = new URLSearchParams(window.location.search).get('payment_intent');
    const stripeResult = new URLSearchParams(window.location.search).get('redirect_status');
    if (paymentId && stripeResult === 'succeeded') {
      setBusy(true); // eslint-disable-line react-hooks/set-state-in-effect -- Keep the payment button busy while confirming a provider redirect.
      void confirmPaid(paymentId).catch((error: unknown) => onError(error instanceof Error ? error.message : 'We could not confirm your card payment.')).finally(() => setBusy(false));
    }
    return () => { live = false; };
  }, [confirmPaid, onError, onReady, slug]);

  async function startPayment() {
    if (checkout.termsAcceptance && !data.termsAccepted) { onError('Accept the store policies before continuing to payment.'); return; }
    setBusy(true); onError('');
    try {
      const response = await fetch(`/api/storefront/${encodeURIComponent(slug)}/stripe/payment-intents`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items: data.cart, address: data.address, shippingRateId: data.shippingRateId, discountCode: data.discountCode ?? '', orderNote: data.orderNote ?? '', termsAccepted: data.termsAccepted ?? false }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.clientSecret || !result.accountId || !result.publishableKey) throw new Error(result.error === 'stripe_unavailable' ? 'Stripe is not enabled for this store yet.' : 'We could not start secure card checkout. Refresh and try again.');
      setIntent({ clientSecret: result.clientSecret, paymentId: result.paymentId, publishableKey: result.publishableKey, accountId: result.accountId });
    } catch (error) { onError(error instanceof Error ? error.message : 'We could not start card checkout.'); }
    finally { setBusy(false); }
  }

  if (hidden) return null;
  return <div className="mt-3 overflow-hidden rounded-xl border border-[#dedad6] bg-white">
    <div className="flex items-center justify-between gap-3 px-4 py-3"><div className="flex items-center gap-2.5"><span className="grid size-8 place-items-center rounded-lg bg-[#f1efff] text-[#635bff]"><CreditCard className="size-4"/></span><div><p className="text-sm font-semibold">Credit or debit card</p><p className="text-xs text-gray-500">Secure payment powered by Stripe</p></div></div><span className="flex items-center gap-1 text-[11px] text-gray-400"><LockKeyhole className="size-3"/>Encrypted</span></div>
    {intent && stripePromise ? <div className="border-t border-gray-100 p-4"><Elements stripe={stripePromise} options={{ clientSecret: intent.clientSecret, appearance: { theme: 'stripe', variables: { colorPrimary: '#df7257', borderRadius: '9px', fontFamily: 'inherit' } } }}><StripePaymentForm slug={slug} paymentId={intent.paymentId} totalCents={totalCents} currency={currency} onPaid={onPaid} onError={onError} setBusy={setBusy}/></Elements></div> : <button type="button" disabled={busy || !setup || totalCents === null} onClick={() => void startPayment()} className="flex w-full items-center justify-between border-t border-gray-100 px-4 py-3.5 text-sm font-semibold text-gray-800 hover:bg-gray-50 disabled:cursor-wait disabled:opacity-60"><span>{busy ? 'Preparing secure card form…' : 'Continue with card'}</span>{busy ? <LoaderCircle className="size-4 animate-spin"/> : <span>{totalCents === null ? '' : formatMoney(totalCents, currency)}</span>}</button>}
  </div>;
}

function StripePaymentForm({ slug, paymentId, totalCents, currency, onPaid, onError, setBusy }: { slug: string; paymentId: string; totalCents: number | null; currency: string; onPaid: Props['onPaid']; onError: Props['onError']; setBusy: (busy: boolean) => void }) {
  const stripe = useStripe(); const elements = useElements(); const [submitting, setSubmitting] = useState(false);
  async function submit(event: React.FormEvent) {
    event.preventDefault(); if (!stripe || !elements || submitting) return;
    setSubmitting(true); setBusy(true); onError('');
    const result = await stripe.confirmPayment({ elements, confirmParams: { return_url: window.location.href }, redirect: 'if_required' });
    if (result.error) { onError(result.error.message || 'Your card payment could not be completed.'); setSubmitting(false); setBusy(false); return; }
    if (result.paymentIntent?.status === 'succeeded') {
      try {
        const response = await fetch(`/api/storefront/${encodeURIComponent(slug)}/stripe/payment-intents/${encodeURIComponent(paymentId)}/confirm`, { method: 'POST' });
        const value = await response.json().catch(() => ({}));
        if (!response.ok || !value.ok) throw new Error('Stripe has not confirmed this payment. Please contact the store before trying again.');
        onPaid({ orderId: value.orderId, orderNumber: value.orderNumber });
      } catch (error) { onError(error instanceof Error ? error.message : 'We could not confirm your card payment.'); }
    }
    setSubmitting(false); setBusy(false);
  }
  return <form onSubmit={submit} className="space-y-4"><PaymentElement options={{ layout: 'tabs' }}/><button type="submit" disabled={!stripe || submitting} className="flex min-h-12 w-full items-center justify-center gap-2 rounded-lg bg-[#df7257] px-4 py-3 text-sm font-semibold text-white hover:bg-[#c85e45] disabled:opacity-60">{submitting ? <><LoaderCircle className="size-4 animate-spin"/>Processing payment…</> : <>Pay {totalCents === null ? '' : formatMoney(totalCents, currency)}</>}</button></form>;
}
