import Link from 'next/link';
import { ArrowUpRight, Building2, ChevronRight, ShieldCheck } from 'lucide-react';
import { KwikPagesLogo } from '@/components/brand/kwikpages-logo';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';
import { Button, Card, ErrorState, PageHeader } from '@/components/ui/ui';
import { connectStorePayPal, connectStoreStripe, setStorePayPalEnabled, setStoreStripeEnabled } from '@/app/actions';
import { ManualPaymentSettings } from '@/components/settings/manual-payment-settings';
import { PaymentProviders } from '@/components/settings/payment-providers';
import type { ManualPaymentMethod } from '@/lib/manual-payment-banks';
import { PlanRequiredDialog } from '@/components/billing/plan-required-dialog';

interface PayPalAccount { connected: boolean; enabled: boolean; merchantEmail: string | null; status: string; platformReady: boolean }
interface StripeAccount { configured: boolean; connected: boolean; accountId: string | null; ready: boolean; enabled: boolean; detailsSubmitted: boolean; chargesEnabled: boolean; payoutsEnabled: boolean }

const markClass = 'grid size-8 shrink-0 place-items-center rounded-lg';
const buttonClass = 'whitespace-nowrap px-2.5 text-xs sm:px-3 sm:text-sm';

export default async function PaymentsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ store }, query] = await Promise.all([getContext(), searchParams]);
  const storePath = '/stores/' + encodeURIComponent(store.id);
  const [paypal, stripe, paymentSettings, billingAccess] = await Promise.all([
    api<PayPalAccount>(storePath + '/paypal'),
    api<StripeAccount>(storePath + '/stripe'),
    api<{ values: Record<string, unknown> }>(storePath + '/settings/payments'),
    api<{ hasPaidPlan: boolean }>(storePath + '/billing/access'),
  ]);
  const paymentMethodsNeedPlan = !billingAccess.ok || !billingAccess.data.hasPaidPlan;
  const configuredManualMethods = paymentSettings.ok && Array.isArray(paymentSettings.data.values.manualPaymentMethods)
    ? paymentSettings.data.values.manualPaymentMethods as ManualPaymentMethod[] : [];
  const workspaceValue = paymentSettings.ok ? paymentSettings.data.values.payment_snap_enabled : undefined;
  const workspaceEnabled = workspaceValue === true || workspaceValue === 'true';
  const stripeAccount = stripe.ok ? stripe.data : undefined;
  const paypalAccount = paypal.ok ? paypal.data : undefined;
  const stripeCanToggle = Boolean(stripeAccount?.connected && (stripeAccount.ready || stripeAccount.enabled));
  const stripeStatus = !stripeAccount ? 'Status unavailable' : stripeAccount.enabled ? 'At checkout' : stripeAccount.ready ? 'Connected' : stripeAccount.connected ? 'Setup incomplete' : 'Disconnected';
  const paypalStatus = !paypalAccount ? 'Status unavailable' : paypalAccount.connected ? (paypalAccount.enabled ? 'At checkout' : 'Connected') : paypalAccount.status === 'pending' ? 'Setup incomplete' : 'Disconnected';

  return <div className="space-y-5">
    <PlanRequiredDialog open={query.planRequired === '1'} />
    <PageHeader title="Payments" description="Manage how customers pay at checkout." />
    {(typeof query.paypalError === 'string' || typeof query.stripeError === 'string') && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">Payment setup could not be completed ({String(query.stripeError ?? query.paypalError)}).</p>}
    {(query.paypalSaved || query.stripeSaved) && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">Checkout payment settings saved.</p>}
    {query.stripe === 'refresh' && <p role="status" className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900">Your Stripe setup link expired. Choose Finish setup to get a new link.</p>}
    {query.stripe === 'return' && <p role="status" className="rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">Stripe account status refreshed.</p>}
    <PaymentProviders providers={[
      {
        name: 'KwikPay', description: 'Card processing setup and the KwikPay finance workspace.', keywords: 'kwik pages debit credit cards payouts',
        status: 'Processor pending',
        mark: <span className={markClass + ' bg-[#fff0e9]'} aria-hidden="true"><KwikPagesLogo showWordmark={false} /></span>,
        action: <Link href="/settings/payments/kwikpay" className="inline-flex min-h-10 items-center gap-1 rounded-lg bg-[#252229] px-2.5 text-xs font-semibold text-white hover:bg-[#413943] sm:px-3 sm:text-sm">{workspaceEnabled ? 'Manage' : 'Set up'}<ArrowUpRight size={14} aria-hidden="true" /></Link>,
      },
      {
        name: 'Stripe', description: stripeAccount && !stripeAccount.configured ? 'Card payments. Stripe setup is required at the platform level.' : 'Accept debit and credit cards through Stripe Connect.',
        keywords: 'debit credit cards', status: stripeStatus, active: Boolean(stripeAccount?.ready),
        mark: <span className={markClass + ' bg-[#f1efff]'}><svg viewBox="0 0 32 32" className="size-5" aria-hidden="true"><path fill="#635BFF" d="M15.5 12.2c0-1.1.9-1.5 2.4-1.5 2.2 0 5 .7 7.2 1.9V5.8a18.5 18.5 0 0 0-7.2-1.4c-5.9 0-9.8 3.1-9.8 8.3 0 8.1 11.1 6.8 11.1 10.3 0 1.4-1.2 1.8-2.8 1.8-2.4 0-5.5-1-7.9-2.4v6.9a19 19 0 0 0 7.9 1.8c6.1 0 10.2-3 10.2-8.3 0-8.7-11.1-7.1-11.1-10.6Z"/></svg></span>,
        accountDetails: stripeAccount?.connected ? [
          stripeAccount.accountId,
          stripeAccount.detailsSubmitted ? 'Business details submitted' : 'Business details required',
          stripeAccount.chargesEnabled ? 'Card payments enabled' : 'Card payments pending',
          stripeAccount.payoutsEnabled ? 'Payouts enabled' : 'Payout setup incomplete',
        ].filter(Boolean).join(' · ') : undefined,
        action: stripeCanToggle ? <form action={setStoreStripeEnabled}>
          <input type="hidden" name="enabled" value={stripeAccount?.enabled ? 'false' : 'true'} />
          <Button variant="secondary" className={buttonClass}>{stripeAccount?.enabled ? 'Disable Stripe' : 'Enable Stripe'}</Button>
        </form> : <form action={connectStoreStripe}>
          <Button variant="secondary" className={buttonClass} disabled={!stripeAccount || (!stripeAccount.configured && !paymentMethodsNeedPlan)}>{stripeAccount?.connected ? 'Finish setup' : 'Connect Stripe'}</Button>
        </form>,
      },
      {
        name: 'PayPal', description: paypalAccount && !paypalAccount.platformReady && !paypalAccount.connected ? 'PayPal checkout. Partner approval is required at the platform level.' : 'Let customers pay with PayPal at checkout.',
        keywords: 'wallet express checkout', status: paypalStatus, active: Boolean(paypalAccount?.connected),
        mark: <span className={markClass + ' bg-[#eaf5ff]'}><svg viewBox="0 0 24 24" className="size-5" fill="#0875c9" aria-hidden="true"><path d="M7.2 2.5h7.4c4.2 0 6.4 2.1 5.7 6.3-.7 4.4-3.1 6.6-7.3 6.6h-2.3l-1.2 5.6H4.8L7.2 2.5Zm4.5 9.4h1.5c1.5 0 2.3-.8 2.6-2.7.3-1.7-.4-2.5-1.8-2.5h-1.4l-.9 5.2Z"/></svg></span>,
        accountDetails: paypalAccount?.connected ? paypalAccount.merchantEmail ?? 'Connected PayPal merchant account' : undefined,
        action: paypalAccount?.connected ? <form action={setStorePayPalEnabled}>
          <input type="hidden" name="enabled" value={paypalAccount.enabled ? 'false' : 'true'} />
          <Button variant="secondary" className={buttonClass}>{paypalAccount.enabled ? 'Disable PayPal' : 'Enable PayPal'}</Button>
        </form> : <form action={connectStorePayPal}>
          <Button variant="secondary" className={buttonClass} disabled={!paypalAccount || (!paypalAccount.platformReady && !paymentMethodsNeedPlan)}>{paypalAccount?.status === 'pending' ? 'Finish setup' : 'Connect PayPal'}</Button>
        </form>,
      },
    ]} />
    {paypalAccount?.connected && paypalAccount.enabled && <p className="px-1 text-xs leading-5 text-stone-600">
      In the <Link href="/online-store/editor" className="font-medium text-brand-700 hover:underline">theme editor</Link>, turn on <strong>Show PayPal at checkout</strong> under Cart and publish the theme to display PayPal to customers.
    </p>}
    {paymentSettings.ok ? <ManualPaymentSettings country={store.country} currency={store.currency} initialMethods={configuredManualMethods} />
      : <ErrorState message="Manual payment settings could not be loaded." />}
    <div className="grid gap-3 sm:grid-cols-2">
      <Card>
        <h2 className="flex items-center gap-2 text-sm font-semibold"><Building2 size={16} aria-hidden="true" />Payouts and settlement</h2>
        <p className="mt-2 text-sm text-stone-600">Stripe and PayPal manage payouts and bank details for their connected accounts.</p>
      </Card>
      <Card>
        <h2 className="flex items-center gap-2 text-sm font-semibold"><ShieldCheck size={16} aria-hidden="true" />Checkout settings</h2>
        <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-sm font-medium text-brand-700">
          <Link href="/settings/checkout" className="inline-flex items-center hover:underline">Manage checkout <ChevronRight size={15} aria-hidden="true" /></Link>
          <Link href="/marketing/discounts" className="hover:underline">Discounts</Link>
          <Link href="/settings/taxes" className="hover:underline">Taxes</Link>
        </div>
      </Card>
    </div>
  </div>;
}
