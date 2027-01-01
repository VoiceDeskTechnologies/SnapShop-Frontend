'use client';

import { useCallback, useEffect, useRef, useState, type ComponentProps } from 'react';
import { useRouter } from 'next/navigation';
import { CreditCard, LoaderCircle, LockKeyhole } from 'lucide-react';
import { countryOptions } from '@/lib/country-currency-data';
import { formatMoney } from '@/lib/format';

interface Config { clientToken: string; sdkUrl: string }
type CardType = 'name' | 'number' | 'expiry' | 'cvv';
interface CardPaymentSession {
  createCardFieldsComponent(options: { type: CardType; placeholder: string }): HTMLElement;
  submit(orderId: string, options?: { billingAddress: Record<string, string> }): Promise<{ data?: { orderId?: string }; state: string }>;
}
interface PayPalSdk {
  findEligibleMethods(options: { currencyCode: string }): Promise<{ isEligible(name: string): boolean }>;
  createPayPalOneTimePaymentSession(options: {
    onApprove(data: { orderId: string }): Promise<void>; onCancel(): void; onError(): void;
  }): Promise<{ start(options: { presentationMode: 'auto' }, order: Promise<{ orderId: string }>): Promise<void> }>;
  createCardFieldsOneTimePaymentSession(): CardPaymentSession;
}
interface PayPalV6 {
  createInstance(options: { clientToken: string; components: string[]; pageType: string }): Promise<PayPalSdk>;
}

export interface PlatformPurchase {
  purpose: 'theme_purchase' | 'plan_purchase';
  itemId: string;
  billingInterval?: 'monthly' | 'annual';
  title: string;
  amountCents: number;
  currency: string;
}
export interface PlanCheckoutOptions { paypal: boolean; stripe: boolean; activeStripe?: boolean }

const billingKeys = ['firstName', 'lastName', 'email', 'address1', 'address2', 'city', 'region', 'postalCode', 'country'] as const;
type Billing = Record<typeof billingKeys[number], string>;
let paypalScript: Promise<PayPalV6> | undefined;

function loadPayPal(url: string) {
  const current = (window as Window & { paypal?: PayPalV6 }).paypal;
  if (current) return Promise.resolve(current);
  paypalScript ??= new Promise<PayPalV6>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = url;
    script.async = true;
    script.onload = () => {
      const sdk = (window as Window & { paypal?: PayPalV6 }).paypal;
      if (sdk) resolve(sdk);
      else reject(new Error('PayPal could not initialize.'));
    };
    script.onerror = () => reject(new Error('PayPal could not load.'));
    document.head.append(script);
  }).catch(error => {
    paypalScript = undefined;
    throw error;
  });
  return paypalScript;
}

function BillingInput({ label, ...input }: ComponentProps<'input'> & { label: string }) {
  return <label className="block min-w-0 text-sm font-medium text-stone-800">
    {label}
    <input {...input} className="mt-1 block min-h-11 w-full rounded-lg border border-stone-300 px-3 py-2 text-sm outline-none focus:border-brand-600" />
  </label>;
}

function paymentError(code: unknown, fallback: string) {
  if (code === 'plan_provider_disabled') return 'This payment method was turned off. Refresh checkout for the available options.';
  if (code === 'active_plan_exists') return 'Manage your current plan in Billing before starting another subscription.';
  if (code === 'billing_details_required') return 'Complete your billing information before paying.';
  return fallback;
}

export function PlatformPayPalCheckout({ purchase, options, preview = false, email = '', country = '' }: {
  purchase: PlatformPurchase; options?: PlanCheckoutOptions; preview?: boolean; email?: string; country?: string;
}) {
  const plan = purchase.purpose === 'plan_purchase';
  const paypalEnabled = plan ? options?.paypal === true : true;
  const stripeEnabled = plan && options?.stripe === true;
  const router = useRouter();
  const billingForm = useRef<HTMLFormElement>(null);
  const paypalButton = useRef<HTMLDivElement>(null);
  const cardInputs = useRef<Partial<Record<CardType, HTMLDivElement | null>>>({});
  const paying = useRef(false);
  const [status, setStatus] = useState<'loading' | 'ready' | 'busy' | 'paid'>(paypalEnabled && !preview ? 'loading' : 'ready');
  const [cardSession, setCardSession] = useState<CardPaymentSession | null>(null);
  const [cardOpen, setCardOpen] = useState(false);
  const [error, setError] = useState('');
  const [paypalError, setPayPalError] = useState('');

  const readBilling = useCallback((): Billing | undefined => {
    if (!plan) return undefined;
    const form = billingForm.current;
    if (!form?.reportValidity()) throw new Error('Complete your billing information before paying.');
    const data = new FormData(form);
    return Object.fromEntries(billingKeys.map(key => [key, String(data.get(key) ?? '').trim()])) as Billing;
  }, [plan]);

  const begin = useCallback(() => {
    if (paying.current) return false;
    paying.current = true;
    setStatus('busy');
    setError('');
    return true;
  }, []);

  const fail = useCallback((message: string) => {
    paying.current = false;
    setStatus('ready');
    setError(message);
  }, []);

  const createOrder = useCallback(async (billing?: Billing) => {
    const response = await fetch('/api/paypal/platform/orders', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ purpose: purchase.purpose, itemId: purchase.itemId, billingInterval: purchase.billingInterval, billing }),
    });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || typeof result.id !== 'string') throw new Error(paymentError(result.error, 'Unable to start PayPal. Please try again.'));
    return { orderId: result.id as string };
  }, [purchase]);

  const capture = useCallback(async (orderId: string) => {
    const response = await fetch(`/api/paypal/platform/orders/${encodeURIComponent(orderId)}/capture`, { method: 'POST' });
    const result = await response.json().catch(() => ({}));
    if (!response.ok || !result.ok) throw new Error(paymentError(result.error, 'PayPal could not confirm this payment. Check Billing before trying again.'));
    setStatus('paid');
    router.replace(plan ? '/billing-plan?purchase=complete' : '/themes?purchase=complete');
    router.refresh();
  }, [plan, router]);

  useEffect(() => {
    if (preview || !paypalEnabled) return;
    let active = true;
    let button: HTMLElement | undefined;
    async function initialize() {
      try {
        const response = await fetch('/api/paypal/platform/config', { cache: 'no-store' });
        if (!response.ok) throw new Error('PayPal is temporarily unavailable.');
        const config = await response.json() as Config;
        const paypal = await loadPayPal(config.sdkUrl);
        const sdk = await paypal.createInstance({ clientToken: config.clientToken, components: ['paypal-payments', 'card-fields'], pageType: 'checkout' });
        const eligible = await sdk.findEligibleMethods({ currencyCode: purchase.currency });
        if (!active) return;
        const wallet = eligible.isEligible('paypal');
        const cards = eligible.isEligible('advanced_cards');
        if (!wallet && !cards) throw new Error('PayPal has no available payment methods for this purchase.');
        if (wallet) {
          const session = await sdk.createPayPalOneTimePaymentSession({
            async onApprove({ orderId }) {
              try { await capture(orderId); }
              catch (reason) { if (active) fail(reason instanceof Error ? reason.message : 'Payment confirmation failed.'); }
            },
            onCancel() { if (active) fail('Payment canceled.'); },
            onError() { if (active) fail('PayPal could not complete the payment. Try again.'); },
          });
          if (!active) return;
          button = document.createElement('paypal-button');
          button.setAttribute('type', 'pay');
          button.setAttribute('aria-label', 'Pay with PayPal');
          button.addEventListener('click', () => {
            if (paying.current) return;
            try {
              const billing = readBilling();
              if (!begin()) return;
              void session.start({ presentationMode: 'auto' }, createOrder(billing)).catch(reason => {
                if (active) fail(reason instanceof Error ? reason.message : 'Unable to open PayPal.');
              });
            } catch (reason) {
              if (active) fail(reason instanceof Error ? reason.message : 'Unable to open PayPal.');
            }
          });
          paypalButton.current?.append(button);
        }
        if (cards) setCardSession(sdk.createCardFieldsOneTimePaymentSession());
        setStatus('ready');
      } catch (reason) {
        if (!active) return;
        setPayPalError(reason instanceof Error ? reason.message : 'PayPal checkout is unavailable.');
        setStatus('ready');
      }
    }
    void initialize();
    return () => { active = false; button?.remove(); };
  }, [begin, capture, createOrder, fail, paypalEnabled, preview, purchase.currency, readBilling]);

  useEffect(() => {
    if (!cardOpen || !cardSession) return;
    const fields: [CardType, string][] = [['name', 'Name on card'], ['number', 'Card number'], ['expiry', 'MM/YY'], ['cvv', 'CVV']];
    const elements: HTMLElement[] = [];
    try {
      for (const [type, placeholder] of fields) {
        const element = cardSession.createCardFieldsComponent({ type, placeholder });
        cardInputs.current[type]?.append(element);
        elements.push(element);
      }
    } catch {
      fail('PayPal could not load the card fields. Try PayPal wallet or refresh the page.');
    }
    return () => { elements.forEach(element => element.remove()); };
  }, [cardOpen, cardSession, fail]);

  async function submitCard() {
    if (!cardSession || paying.current) return;
    try {
      const billing = readBilling();
      if (!begin()) return;
      const { orderId } = await createOrder(billing);
      const result = await cardSession.submit(orderId, billing ? { billingAddress: {
        streetAddress: [billing.address1, billing.address2].filter(Boolean).join(', '),
        city: billing.city, state: billing.region, postalCode: billing.postalCode, countryCode: billing.country,
      } } : undefined);
      if (result.state !== 'succeeded') throw new Error(result.state === 'canceled' ? 'Card verification canceled.' : 'Check your card details and try again.');
      await capture(result.data?.orderId ?? orderId);
    } catch (reason) {
      fail(reason instanceof Error ? reason.message : 'Card payment failed. Please try again.');
    }
  }

  async function startStripe() {
    if (paying.current) return;
    try {
      const billing = readBilling();
      if (!begin()) return;
      const response = await fetch('/api/billing/stripe/checkout', {
        method: 'POST', headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ planId: purchase.itemId, interval: purchase.billingInterval, billing }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || typeof result.url !== 'string') throw new Error(paymentError(result.error, 'Stripe could not start your subscription.'));
      window.location.assign(result.url);
    } catch (reason) {
      fail(reason instanceof Error ? reason.message : 'Stripe checkout could not start.');
    }
  }

  const busy = status === 'busy' || status === 'paid';
  const methodsAvailable = paypalEnabled || stripeEnabled;
  return <section className="space-y-5 rounded-2xl border border-[#e8e3de] bg-white p-5 shadow-sm sm:p-6">
    {plan && (methodsAvailable || preview) && <form ref={billingForm} onSubmit={event => event.preventDefault()}>
      <fieldset disabled={preview} className="grid gap-3 sm:grid-cols-2">
        <legend className="mb-3 text-base font-semibold">Billing information</legend>
        <BillingInput label="First name" name="firstName" autoComplete="billing given-name" required maxLength={60}/>
        <BillingInput label="Last name" name="lastName" autoComplete="billing family-name" required maxLength={60}/>
        <div className="sm:col-span-2"><BillingInput label="Billing email" name="email" type="email" autoComplete="billing email" defaultValue={email} required maxLength={254}/></div>
        <div className="sm:col-span-2"><BillingInput label="Street address" name="address1" autoComplete="billing address-line1" required maxLength={120}/></div>
        <div className="sm:col-span-2"><BillingInput label="Apartment or suite (optional)" name="address2" autoComplete="billing address-line2" maxLength={120}/></div>
        <BillingInput label="City or town" name="city" autoComplete="billing address-level2" required maxLength={100}/>
        <BillingInput label="State, parish or region" name="region" autoComplete="billing address-level1" maxLength={100}/>
        <BillingInput label="Postal code (if applicable)" name="postalCode" autoComplete="billing postal-code" maxLength={32}/>
        <label className="text-sm font-medium text-stone-800">Country
          <select name="country" autoComplete="billing country" defaultValue={country.trim().toUpperCase()} required
            className="mt-1 block min-h-11 w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm outline-none focus:border-brand-600">
            <option value="">Select country</option>
            {countryOptions.map(item => <option key={item.code} value={item.code}>{item.name}</option>)}
          </select>
        </label>
      </fieldset>
    </form>}
    <h2 className="flex items-center gap-2 font-semibold"><CreditCard size={17} aria-hidden="true"/>Payment</h2>
    {!methodsAvailable && <p role="status" className="rounded-lg bg-stone-100 p-3 text-sm text-stone-700">{options?.activeStripe ? 'You have a Stripe subscription. Manage it in Billing.' : 'Plan checkout is currently unavailable.'}</p>}
    {paypalEnabled && <div className="space-y-3">
      {plan && <p className="text-sm text-stone-600">PayPal covers one billing period. Renew by making another payment.</p>}
      {preview ? <><button disabled className="w-full rounded-lg bg-[#ffc439] px-4 py-3 text-sm font-semibold text-[#15396b]">PayPal</button><button disabled className="w-full rounded-lg border border-stone-300 px-4 py-3 text-sm font-semibold">Pay with debit or credit card</button></> : <>
        {status === 'loading' && <p role="status" className="flex items-center gap-2 text-sm text-stone-600"><LoaderCircle size={16} className="animate-spin"/>Loading PayPal</p>}
        {paypalError && <p role="alert" className="rounded-lg bg-amber-50 p-3 text-sm text-amber-900">{paypalError}</p>}
        <div ref={paypalButton} className="flex justify-center [&_paypal-button]:min-h-12 [&_paypal-button]:w-full"/>
        {cardSession && <div className="overflow-hidden rounded-xl border border-stone-200">
          <button type="button" aria-expanded={cardOpen} onClick={() => setCardOpen(!cardOpen)} disabled={busy}
            className="flex min-h-12 w-full items-center justify-between gap-2 px-4 text-left text-sm font-semibold">
            Pay with debit or credit card <span aria-hidden="true">{cardOpen ? '-' : '+'}</span>
          </button>
          {cardOpen && <div className="grid grid-cols-2 gap-3 border-t border-stone-100 p-4">
            {(['name', 'number', 'expiry', 'cvv'] as const).map(type => <div key={type}
              ref={node => { cardInputs.current[type] = node; }}
              className={`h-11 rounded-lg border border-stone-300 px-2 ${type === 'name' || type === 'number' ? 'col-span-2' : ''}`} />)}
            <button type="button" disabled={busy} onClick={() => void submitCard()} className="col-span-2 rounded-lg bg-brand-500 px-4 py-3 text-sm font-semibold disabled:opacity-60">
              Pay {formatMoney(purchase.amountCents, purchase.currency)}
            </button>
          </div>}
        </div>}
      </>}
    </div>}
    {stripeEnabled && <div className="space-y-2">
      <button type="button" disabled={preview || busy} onClick={() => void startStripe()}
        className="w-full rounded-xl bg-[#635bff] px-4 py-3 text-sm font-semibold text-white hover:bg-[#5148df] disabled:opacity-60">
        Continue to Stripe
      </button>
      <p className="text-xs text-stone-600">Stripe subscriptions renew automatically each billing period.</p>
    </div>}
    {error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
    {status === 'busy' && <p role="status" className="flex items-center gap-2 text-sm text-stone-600"><LoaderCircle size={16} className="animate-spin"/>Processing payment</p>}
    {methodsAvailable && <p className="flex items-center gap-2 text-xs text-stone-600"><LockKeyhole size={14} aria-hidden="true"/>Card details are handled by the payment provider.</p>}
  </section>;
}
