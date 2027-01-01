import Link from 'next/link';
import { Clock3, Eye, Sparkles } from 'lucide-react';
import { PricingPlans } from '@/components/pricing/pricing-plans';
import { SubscriptionControl } from '@/components/billing/subscription-control';
import { Card, EmptyState, ErrorState, PageHeader } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

interface Plan { id: string; slug: string; name: string; monthly_price_cents: number; annual_price_cents: number; currency: string; features: string[]; store_limit: number; staff_limit: number; monthly_ai_credits: number | null }
interface Current { subscription: { status: string; billing_interval: string; started_at: string; current_period_end: string | null; trial_started_at: string | null; trial_ends_at: string | null; cancel_at_period_end:boolean; payment_provider:string|null; plan_id: string; plan_name: string } | null }

export async function PlanWorkspace({ searchParams, settings = false }: { searchParams: Promise<Record<string, string | string[] | undefined>>; settings?: boolean }) {
  const [{ store }, query] = await Promise.all([getContext(), searchParams]);
  const [catalog, current] = await Promise.all([
    api<{ plans: Plan[] }>('/billing/plans'),
    api<Current>(`/stores/${encodeURIComponent(store.id)}/billing/subscription`),
  ]);
  const subscription = current.ok ? current.data.subscription : null;
  const freeTrial = subscription?.status === 'trialing' && Boolean(subscription.trial_started_at);

  return <div className="space-y-5">
    <PageHeader title={settings ? 'Plan' : 'Billing & plans'} description="Compare plans and choose the one that fits your business." actions={<div className="flex flex-wrap gap-2"><Link href="/platform-checkout?preview=1" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold"><Eye className="size-4"/>Preview checkout</Link><Link href="/themes" className="rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-semibold">Explore themes</Link></div>} />
    {query.purchase === 'complete' && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">Your plan payment is confirmed.</p>}
    {query.billing === 'success' && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">Stripe is confirming your subscription. This page will show the active plan once confirmation arrives.</p>}
    {query.billing === 'cancelled' && <p role="status" className="rounded-xl border border-gray-200 bg-gray-50 p-4 text-sm text-gray-700">Checkout was canceled. Your current plan is unchanged.</p>}
    {query.trial === 'ended' && <p role="status" className="rounded-xl border border-[#f1d0bd] bg-[#fff8f3] p-4 text-sm text-[#714b3e]">Your 14-day trial has ended. Choose a plan below to continue building with KwikPages.</p>}
    {query.required === 'payment-method' && <p role="status" className="rounded-xl border border-[#f1d0bd] bg-[#fff8f3] p-4 text-sm text-[#714b3e]">Choose a plan to activate payment methods and accept checkout payments for your store.</p>}
    {!current.ok ? <ErrorState message="Your current subscription could not be loaded." /> : <Card><div className="flex items-start justify-between gap-4"><div><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Current plan</p><h2 className="mt-1 text-xl font-semibold">{freeTrial ? '14-day free trial' : subscription?.plan_name ?? 'No active plan'}</h2><p className="mt-1 text-sm text-gray-600">{freeTrial ? 'Explore your workspace free while you build.' : subscription ? `${subscription.status} · ${subscription.billing_interval}` : 'Choose a plan below to activate this store.'}</p>{freeTrial && subscription?.trial_ends_at && <p className="mt-2 flex items-center gap-2 text-xs font-medium text-[#a45134]"><Clock3 className="size-4"/>Trial ends {new Date(subscription.trial_ends_at).toLocaleString()}</p>}{subscription?.current_period_end && !freeTrial && <p className="mt-2 flex items-center gap-2 text-xs text-gray-500"><Clock3 className="size-4"/>Paid through {new Date(subscription.current_period_end).toLocaleDateString()}</p>}{subscription?.payment_provider==='stripe'&&<SubscriptionControl cancelAtPeriodEnd={subscription.cancel_at_period_end} currentPeriodEnd={subscription.current_period_end}/>}</div><span className="grid size-11 place-items-center rounded-xl bg-brand-50 text-brand-700"><Sparkles className="size-5"/></span></div></Card>}
    {!catalog.ok ? <ErrorState message="Plan options are temporarily unavailable." /> : catalog.data.plans.length === 0 ? <Card><EmptyState title="Plans are being set up" description="Plan options are not available right now. Please check back soon or contact KwikPages support." /></Card> : <section className="rounded-2xl bg-[#f5f1eb] px-4 py-8 sm:px-6"><div className="mx-auto max-w-7xl"><div className="mb-7 text-center"><h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">Choose your plan</h2><p className="mt-2 text-sm text-gray-600">PayPal purchases cover one billing period. Stripe subscriptions renew automatically when offered at checkout.</p></div><PricingPlans plans={catalog.data.plans} purchasePath="/platform-checkout" currentPlanId={subscription?.plan_id} /></div></section>}
  </div>;
}
