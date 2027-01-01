import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { PlatformPayPalCheckout, type PlatformPurchase, type PlanCheckoutOptions } from '@/components/payments/platform-paypal-checkout';
import { api } from '@/lib/api';
import { publicApi } from '@/lib/public-api';
import { getContext } from '@/lib/session';
import { Card, PageHeader } from '@/components/ui/ui';
import { formatMoney } from '@/lib/format';

interface PlanCatalog { plans:{id:string;name:string;monthly_price_cents:number;annual_price_cents:number;currency:string}[] }
interface ThemeData { theme:{id:string;slug:string;name:string;price_cents:number;currency:string;status:string} }
export default async function PlatformCheckoutPage({searchParams}:{searchParams:Promise<Record<string,string|string[]|undefined>>}) {
  const [query,context]=await Promise.all([searchParams,getContext()]);
  if(query.preview==='1'){
    const purchase:PlatformPurchase={purpose:'plan_purchase',itemId:'preview',billingInterval:'monthly',title:'Launch · monthly access',amountCents:2999,currency:'USD'};
    return <Checkout purchase={purchase} backHref="/billing-plan" options={{ paypal: true, stripe: false }} preview />;
  }
  const purpose=query.purpose==='theme'?'theme_purchase':query.purpose==='plan'?'plan_purchase':null;
  const id=typeof query.id==='string'?query.id:'';
  if(!purpose||!id)notFound();
  let purchase:PlatformPurchase;
  let backHref='/billing-plan';
  if(purpose==='theme_purchase'){
    const theme=await publicApi<ThemeData>(`/public/themes/by-id/${encodeURIComponent(id)}`);if(!theme.ok)notFound();
    if(theme.data.theme.status!=='published'||theme.data.theme.price_cents<=0)notFound();
    const ownership=await api<{items:{id:string}[]}>(`/stores/${encodeURIComponent(context.store.id)}/theme-purchases`);
    if(ownership.ok&&ownership.data.items.some((item)=>item.id===id))redirect(`/themes/${encodeURIComponent(theme.data.theme.slug)}?purchased=1`);
    purchase={purpose,itemId:id,title:theme.data.theme.name,amountCents:theme.data.theme.price_cents,currency:theme.data.theme.currency};backHref=`/themes`;
  }else{
    const interval=query.interval==='annual'?'annual':query.interval==='monthly'?'monthly':null;if(!interval)notFound();
    const plans=await api<PlanCatalog>('/billing/plans');if(!plans.ok)notFound();const plan=plans.data.plans.find((item)=>item.id===id);if(!plan)notFound();
    purchase={purpose,itemId:id,billingInterval:interval,title:`${plan.name} · ${interval} access`,amountCents:interval==='annual'?plan.annual_price_cents:plan.monthly_price_cents,currency:plan.currency};
  }
  if(purchase.amountCents<=0)notFound();
  const result = purpose === 'plan_purchase'
    ? await api<PlanCheckoutOptions>(`/stores/${encodeURIComponent(context.store.id)}/billing/plan-checkout-options`)
    : undefined;
  const options = result?.ok ? result.data : undefined;
  return <Checkout purchase={purchase} backHref={backHref} options={options}
    email={context.user.email ?? ''} country={context.store.country ?? ''} />;
}

function Checkout({ purchase, backHref, options, preview, email, country }: {
  purchase: PlatformPurchase; backHref: string; options?: PlanCheckoutOptions;
  preview?: boolean; email?: string; country?: string;
}) {
  const plan = purchase.purpose === 'plan_purchase';
  return <main className="min-h-screen bg-[#f8f7f5] px-4 py-8 sm:px-6 sm:py-12">
    <div className="mx-auto max-w-5xl">
      <Link href={backHref} className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 hover:underline"><ArrowLeft size={16} />Back</Link>
      <div className="mt-5"><PageHeader title={preview ? 'Checkout preview' : 'Secure checkout'}
        description={preview ? 'Preview the plan checkout page.' : plan ? 'Enter your billing details and choose how to pay.' : 'Review your theme purchase before paying.'}/></div>
      {preview && <p className="mb-4 rounded-xl bg-blue-50 p-4 text-sm text-blue-900">Payments are disabled in preview.</p>}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(310px,.65fr)]">
        <PlatformPayPalCheckout purchase={purchase} options={options} preview={preview} email={email} country={country} />
        <Card className="h-fit">
          <h2 className="text-sm font-semibold text-stone-700">Purchase summary</h2>
          <p className="mt-2 text-xl font-semibold">{purchase.title}</p>
          {!plan && <p className="mt-2 text-sm text-stone-600">Single theme license for this store.</p>}
          {plan && <div className="mt-2 space-y-1 text-sm text-stone-600">
            {options?.paypal && <p>PayPal covers one billing period.</p>}
            {options?.stripe && <p>Stripe renews automatically.</p>}
          </div>}
          <div className="mt-6 flex flex-wrap justify-between gap-2 border-t border-stone-100 pt-4">
            <span className="text-sm text-stone-600">Total due today</span>
            <span className="text-xl font-semibold">{formatMoney(purchase.amountCents,purchase.currency)}</span>
          </div>
          <p className="mt-4 flex items-center gap-2 text-xs text-stone-600"><LockKeyhole size={14}/>Your payment provider handles your card details.</p>
        </Card>
      </div>
    </div>
  </main>;
}
