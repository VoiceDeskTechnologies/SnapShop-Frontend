
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Filter, Search, Users } from 'lucide-react';
import { AddCustomerDialog } from '@/components/customers/add-customer-dialog';
import { Badge, Card, EmptyState, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { formatDateTime, formatMoney } from '@/lib/format';
import { getContext } from '@/lib/session';
import { ActionForm } from '@/components/action-form';
import { updateMarketingConsent } from '../../actions';

export const metadata = { title: 'Customers' };

interface CustomerRow {
  id: string; email: string | null; first_name: string | null; last_name: string | null; phone: string | null;
  accepts_marketing: boolean; created_at: string; order_count: number; total_spent_cents: number; tags: string[];
}

export default async function CustomersPage({ searchParams }: { searchParams: Promise<{ q?: string; marketing?: string; offset?: string }> }) {
  const ctx = await getContext();
  const { q = '', marketing = '', offset: offsetParam } = await searchParams;
  const offset = /^\d{1,7}$/.test(offsetParam ?? '') ? Number(offsetParam) : 0;
  const filter = marketing === 'subscribed' || marketing === 'unsubscribed' ? marketing : '';
  const qs = new URLSearchParams({ limit: '25', offset: String(offset) });
  if (q.trim()) qs.set('q', q.trim());
  if (filter) qs.set('marketing', filter);
  const res = await api<{ items: CustomerRow[]; total: number; limit: number; offset: number; totals: { customers: number; subscribed: number } }>(`/stores/${ctx.store.id}/customers?${qs}`);
  function pageUrl(newOffset: number) { const params = new URLSearchParams(qs); params.set('offset', String(newOffset)); return `/customers?${params}`; }
  const views = [
    { label: 'All customers', value: '' },
    { label: 'Subscribed', value: 'subscribed' },
    { label: 'Not subscribed', value: 'unsubscribed' },
  ];
  return <>
    <PageHeader title="Customers" description="Understand customer relationships, purchase history, and marketing preferences." actions={<AddCustomerDialog/>}/>
    {!res.ok ? <ErrorState message={describeApiError(res.status,res.error)}/> : <>
      <div className="mb-4 grid gap-3 sm:grid-cols-2"><Card className="flex items-center justify-between p-4"><div><p className="text-sm text-gray-500">Customers</p><p className="mt-1 text-2xl font-semibold">{res.data.totals.customers.toLocaleString()}</p></div><span className="grid size-10 place-items-center rounded-xl bg-[#fff0e9] text-[#E97649]"><Users size={19}/></span></Card><Card className="flex items-center justify-between p-4"><div><p className="text-sm text-gray-500">Email subscribers</p><p className="mt-1 text-2xl font-semibold">{res.data.totals.subscribed.toLocaleString()}</p></div><span className="grid size-10 place-items-center rounded-xl bg-emerald-50 text-emerald-700"><Filter size={18}/></span></Card></div>
      <Card className="overflow-hidden p-0">
        <nav aria-label="Customer segments" className="flex gap-1 overflow-x-auto border-b border-gray-200 px-3 pt-2">{views.map((view)=><Link key={view.label} href={`/customers?${new URLSearchParams({...(q?{q}:{}),...(view.value?{marketing:view.value}:{})})}`} aria-current={filter===view.value?'page':undefined} className={`shrink-0 rounded-t-lg border-b-2 px-3 py-3 text-sm font-medium ${filter===view.value?'border-[#FFA07A] text-gray-900':'border-transparent text-gray-500 hover:text-gray-900'}`}>{view.label}</Link>)}</nav>
        <form role="search" className="flex flex-wrap items-center gap-2 border-b border-gray-100 p-4"><label className="relative min-w-[220px] flex-1"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400"/><span className="sr-only">Search customers</span><input name="q" defaultValue={q} placeholder="Search customers by name or email" className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-[#FFA07A] focus:outline-none"/></label><label className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600"><Filter size={15}/><span className="sr-only">Marketing preference</span><select name="marketing" defaultValue={filter} className="bg-transparent outline-none"><option value="">All marketing preferences</option><option value="subscribed">Subscribed</option><option value="unsubscribed">Not subscribed</option></select></label><button className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-black">Search</button></form>
        {res.data.items.length===0 ? <div className="p-4"><EmptyState title={q?'No customers match your search':'No customers in this view'} description={q?'Try a different name or email, or clear your filters.':'Customer profiles are added when someone checks out or when you add one.'} action={(q||filter)?<Link href="/customers" className="text-sm font-medium text-brand-700">Clear filters</Link>:undefined}/></div> : <>
          <div className="hidden overflow-x-auto md:block"><table className="w-full min-w-[860px] text-left text-sm"><thead className="bg-gray-50 text-xs text-gray-500"><tr><th className="px-3 py-3 font-medium">Customer</th><th className="px-3 py-3 font-medium">Location</th><th className="px-3 py-3 font-medium">Orders</th><th className="px-3 py-3 font-medium">Amount spent</th><th className="px-3 py-3 font-medium">Email subscription</th><th className="px-4 py-3 font-medium">Customer since</th></tr></thead><tbody className="divide-y divide-gray-100">{res.data.items.map((c)=>{const name=[c.first_name,c.last_name].filter(Boolean).join(' '); return <tr key={c.id} className="hover:bg-[#fffaf7]"><td className="px-3 py-3"><div className="flex items-center gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-full bg-[#fff0e9] text-sm font-semibold text-[#a94f32]">{(name||c.email||'?').slice(0,1).toUpperCase()}</span><div className="min-w-0"><p className="truncate font-semibold text-gray-900">{name||'Unnamed customer'}</p><p className="truncate text-xs text-gray-500">{c.email||'No email provided'}</p></div></div></td><td className="px-3 py-3 text-gray-500">{c.phone||'?'}</td><td className="px-3 py-3">{c.order_count}</td><td className="whitespace-nowrap px-3 py-3 font-medium">{formatMoney(c.total_spent_cents,ctx.store.currency)}</td><td className="px-3 py-3"><div className="flex flex-col items-start gap-1.5"><Badge value={c.accepts_marketing?'Subscribed':'Not subscribed'}/><ActionForm action={updateMarketingConsent} submitLabel={c.accepts_marketing?'Unsubscribe':'Mark subscribed'} confirmMessage={c.accepts_marketing?undefined:'Only mark this customer subscribed if they agreed to receive marketing emails.'}><input type="hidden" name="customerId" value={c.id}/><input type="hidden" name="consent" value={String(!c.accepts_marketing)}/></ActionForm></div></td><td className="whitespace-nowrap px-4 py-3 text-gray-500">{formatDateTime(c.created_at)}</td></tr>})}</tbody></table></div>
          <ul className="divide-y divide-gray-100 md:hidden">{res.data.items.map((c)=>{const name=[c.first_name,c.last_name].filter(Boolean).join(' ');return <li key={c.id} className="p-4"><div className="flex items-center gap-3"><span className="grid size-10 place-items-center rounded-full bg-[#fff0e9] font-semibold text-[#a94f32]">{(name||c.email||'?').slice(0,1).toUpperCase()}</span><div className="min-w-0 flex-1"><p className="truncate font-semibold">{name||'Unnamed customer'}</p><p className="truncate text-sm text-gray-500">{c.email||'No email provided'}</p></div><p className="font-semibold">{formatMoney(c.total_spent_cents,ctx.store.currency)}</p></div><div className="mt-3 flex items-center justify-between text-xs text-gray-500"><span>{c.order_count} {c.order_count===1?'order':'orders'}</span><Badge value={c.accepts_marketing?'Subscribed':'Not subscribed'}/></div><div className="mt-2"><ActionForm action={updateMarketingConsent} submitLabel={c.accepts_marketing?'Unsubscribe':'Mark subscribed'} confirmMessage={c.accepts_marketing?undefined:'Only mark this customer subscribed if they agreed to receive marketing emails.'}><input type="hidden" name="customerId" value={c.id}/><input type="hidden" name="consent" value={String(!c.accepts_marketing)}/></ActionForm></div></li>})}</ul>
        </>}
        {res.data.total>0&&<div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 text-sm text-gray-500"><span>Showing {offset+1}?{Math.min(offset+res.data.items.length,res.data.total)} of {res.data.total} customers</span><div className="flex gap-2"><Link aria-disabled={offset===0} className={`inline-flex items-center gap-1 rounded-md border px-3 py-1.5 ${offset===0?'pointer-events-none text-gray-300':'text-gray-700 hover:bg-gray-50'}`} href={pageUrl(Math.max(0,offset-25))}><ChevronLeft size={15}/>Previous</Link><Link aria-disabled={offset+res.data.items.length>=res.data.total} className={`inline-flex items-center gap-1 rounded-md border px-3 py-1.5 ${offset+res.data.items.length>=res.data.total?'pointer-events-none text-gray-300':'text-gray-700 hover:bg-gray-50'}`} href={pageUrl(offset+25)}>Next<ChevronRight size={15}/></Link></div></div>}
      </Card>

    </>}
  </>;
}




