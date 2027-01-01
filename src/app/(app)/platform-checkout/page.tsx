import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { ArrowLeft, LockKeyhole } from 'lucide-react';
import { PlatformPayPalCheckout, type PlatformPurchase } from '@/components/payments/platform-paypal-checkout';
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
    return <main className="min-h-screen bg-[#f8f7f5] px-4 py-8 sm:px-6 sm:py-12"><div className="mx-auto max-w-5xl"><Link href="/billing-plan" className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 hover:underline"><ArrowLeft className="size-4"/>Back to plans</Link><div className="mt-5"><PageHeader title="Checkout preview" description="Review the customer checkout layout. This preview shows recurring plan checkout."/></div>
      <div className="mb-5 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">Preview mode · payment buttons are disabled and no payment request is made.</div>
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(310px,.72fr)]"><PlatformPayPalCheckout purchase={purchase} preview/><Card className="h-fit"><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Purchase summary</p><h2 className="mt-2 text-xl font-semibold">{purchase.title}</h2><p className="mt-2 text-sm text-gray-600">Renews automatically at the selected billing interval.</p><div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4"><span className="text-sm text-gray-600">Total due today</span><span className="text-2xl font-semibold">{formatMoney(purchase.amountCents,purchase.currency)}</span></div><p className="mt-4 flex items-center gap-2 text-xs text-gray-500"><LockKeyhole className="size-3.5"/>KwikPages does not receive your card details.</p></Card></div>
    </div></main>;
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
  return <main className="min-h-screen bg-[#f8f7f5] px-4 py-8 sm:px-6 sm:py-12"><div className="mx-auto max-w-5xl"><Link href={backHref} className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 hover:underline"><ArrowLeft className="size-4"/>Back</Link><div className="mt-5"><PageHeader title="Secure checkout" description={purpose === 'plan_purchase' ? 'Review your subscription before paying with Stripe.' : 'Review your theme purchase before paying with PayPal.'}/></div>
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(310px,.72fr)]"><PlatformPayPalCheckout purchase={purchase}/><Card className="h-fit"><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Purchase summary</p><h2 className="mt-2 text-xl font-semibold">{purchase.title}</h2><p className="mt-2 text-sm text-gray-600">{purpose==='theme_purchase'?'Single theme license for this store.':'Renews automatically at the selected billing interval.'}</p><div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-4"><span className="text-sm text-gray-600">Total due today</span><span className="text-2xl font-semibold">{formatMoney(purchase.amountCents,purchase.currency)}</span></div><p className="mt-4 flex items-center gap-2 text-xs text-gray-500"><LockKeyhole className="size-3.5"/>KwikPages does not receive your card details.</p></Card></div>
  </div></main>;
}
