import Link from 'next/link';
import { ChevronLeft, ChevronRight, Filter, Search } from 'lucide-react';
import { Badge, Card, EmptyState, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { AddOrderDialog } from '@/components/orders/add-order-dialog';
import { OrdersTable, type OrdersTableRow } from '@/components/orders/orders-table';
import { api } from '@/lib/api';
import { formatDateTime, formatMoney } from '@/lib/format';
import { getContext } from '@/lib/session';
import { OrderActions } from '@/components/orders/order-actions';

export const metadata = { title: 'Orders' };

type OrderRow = OrdersTableRow;
interface CatalogVariant { variant_id: string; product_title: string; variant_title: string; sku: string | null; price_cents: number; currency: string }

export default async function OrdersPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; paymentStatus?: string; fulfilmentStatus?: string; offset?: string; manualPaymentConfirmed?: string; paymentError?: string }> }) {
  const ctx = await getContext();
  const { q = '', status = '', paymentStatus = '', fulfilmentStatus = '', offset: offsetParam, manualPaymentConfirmed, paymentError } = await searchParams;
  const offset = /^\d{1,7}$/.test(offsetParam ?? '') ? Number(offsetParam) : 0;
  const params = new URLSearchParams({ limit: '25', offset: String(offset) });
  if (q.trim()) params.set('q', q.trim());
  if (status) params.set('status', status);
  if (paymentStatus) params.set('paymentStatus', paymentStatus);
  if (fulfilmentStatus) params.set('fulfilmentStatus', fulfilmentStatus);
  const [res, productRes] = await Promise.all([
    api<{ items: OrderRow[]; total: number; limit: number; offset: number; canManage: boolean }>(`/stores/${ctx.store.id}/orders?${params}`),
    api<{ items: CatalogVariant[] }>(`/stores/${ctx.store.id}/order-products`),
  ]);
  const urlFor = (changes: Record<string, string | null>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    if (!('offset' in changes)) next.set('offset', '0');
    return `/orders?${next}`;
  };
  const tabs = [
    { label: 'All orders', changes: { status: null, paymentStatus: null, fulfilmentStatus: null } },
    { label: 'Unfulfilled', changes: { status: null, paymentStatus: null, fulfilmentStatus: 'unfulfilled' } },
    { label: 'Unpaid', changes: { status: null, paymentStatus: 'pending', fulfilmentStatus: null } },
    { label: 'Open', changes: { status: 'open', paymentStatus: null, fulfilmentStatus: null } },
  ] as const;
  const activeTab = fulfilmentStatus === 'unfulfilled' ? 'Unfulfilled' : paymentStatus === 'pending' ? 'Unpaid' : status === 'open' ? 'Open' : 'All orders';
  const hasFilters = Boolean(q || status || paymentStatus || fulfilmentStatus);
  return <>
    <PageHeader title="Orders" description="Track payments, fulfillment, and every order placed on your storefront." actions={<>
      <Link href="/orders/payment-review" className="inline-flex min-h-11 items-center rounded-lg border border-gray-300 bg-white px-3 text-sm font-semibold hover:bg-gray-50">Payment review</Link>
      <AddOrderDialog products={productRes.ok ? productRes.data.items : []}/>
    </>}/>
    {manualPaymentConfirmed && <p role="status" className="mb-4 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">Manual payment marked as received.</p>}
    {paymentError && <p role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">{paymentError === 'insufficient_inventory' ? 'Payment was not marked as received because the order items no longer have enough available stock. Reconcile inventory or update the order before confirming payment.' : `Could not update the payment (${paymentError}). Refresh and try again.`}</p>}
    <Card className="overflow-hidden p-0">
      <nav aria-label="Order views" className="flex max-w-full snap-x snap-proximity gap-1 overflow-x-auto overscroll-x-contain border-b border-gray-200 px-3 pt-2">{tabs.map((tab) => <Link key={tab.label} href={urlFor(tab.changes)} aria-current={activeTab === tab.label ? 'page' : undefined} className={`shrink-0 snap-start rounded-t-lg border-b-2 px-3 py-3 text-sm font-medium ${activeTab === tab.label ? 'border-[#FFA07A] text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-900'}`}>{tab.label}</Link>)}</nav>
      <form role="search" className="snap-filters border-b border-gray-100 p-4">
        {status && <input type="hidden" name="status" value={status}/>}
        <label className="relative snap-query"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-gray-400"/><span className="sr-only">Search orders</span><input name="q" defaultValue={q} placeholder="Search orders" className="w-full rounded-lg border border-gray-300 py-2 pl-9 pr-3 text-sm focus:border-[#FFA07A] focus:outline-none"/></label>
        <label className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600"><Filter size={15}/><span className="sr-only">Payment status</span><select name="paymentStatus" defaultValue={paymentStatus} className="bg-transparent outline-none"><option value="">Any payment</option>{[['pending', 'Pending'], ['authorized', 'Authorized'], ['paid', 'Paid'], ['partially_refunded', 'Partially refunded'], ['refunded', 'Refunded'], ['voided', 'Voided']].map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <label className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm text-gray-600"><span className="sr-only">Fulfillment status</span><select name="fulfilmentStatus" defaultValue={fulfilmentStatus} className="bg-transparent outline-none"><option value="">Any fulfillment</option>{[['unfulfilled', 'Unfulfilled'], ['partial', 'Partially fulfilled'], ['fulfilled', 'Fulfilled'], ['returned', 'Returned']].map(([value, label]) => <option key={value} value={value}>{label}</option>)}</select></label>
        <button type="submit" className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white hover:bg-black">Search</button>
      </form>
      {!res.ok ? <div className="p-4"><ErrorState message={describeApiError(res.status, res.error)}/></div> : res.data.items.length === 0 ? <div className="p-4"><EmptyState title={hasFilters ? 'No orders match these filters' : 'No orders yet'} description={hasFilters ? 'Try another search or clear a filter to see more orders.' : 'Orders from storefront checkouts and orders you add manually will appear here with their payment and fulfillment details.'} action={hasFilters ? <Link href="/orders" className="text-sm font-medium text-brand-700">Clear filters</Link> : undefined}/></div> : <>
        <OrdersTable rows={res.data.items} canManage={res.data.canManage}/>
        <ul className="divide-y divide-gray-100 md:hidden">{res.data.items.map((order) => <li key={order.id} className="p-4"><div className="flex items-start justify-between gap-2"><div><p className="font-semibold"><Link href={`/orders/${encodeURIComponent(order.id)}`} className="hover:text-brand-700 hover:underline">Order #{order.order_number}</Link></p><p className="mt-1 text-xs text-gray-500">{formatDateTime(order.placed_at)}</p></div><div className="flex items-center gap-2"><p className="font-semibold">{formatMoney(order.total_cents, order.currency.trim())}</p><OrderActions order={order} canManage={res.data.canManage}/></div></div><p className="mt-3 truncate text-sm">{order.email ?? 'Guest checkout'}</p>{order.payment_method && <p className="mt-1 text-xs text-gray-600">Payment: {order.payment_method}</p>}{order.customer_note && <p className="mt-1 line-clamp-2 text-xs text-gray-500">Note: {order.customer_note}</p>}<div className="mt-3 flex flex-wrap items-center gap-2"><Badge value={order.payment_status}/><Badge value={order.fulfilment_status}/><Badge value={order.status}/></div></li>)}</ul>
      </>}
      {res.ok && res.data.total > 0 && <div className="flex flex-wrap items-center justify-between gap-3 border-t border-gray-200 px-4 py-3 text-sm text-gray-500"><span>Showing {offset + 1}–{Math.min(offset + res.data.items.length, res.data.total)} of {res.data.total} orders</span><div className="flex gap-2"><Link aria-disabled={offset === 0} className={`inline-flex items-center gap-1 rounded-md border px-3 py-1.5 ${offset === 0 ? 'pointer-events-none text-gray-300' : 'text-gray-700 hover:bg-gray-50'}`} href={urlFor({ offset: String(Math.max(0, offset - 25)) })}><ChevronLeft size={15}/>Previous</Link><Link aria-disabled={offset + res.data.items.length >= res.data.total} className={`inline-flex items-center gap-1 rounded-md border px-3 py-1.5 ${offset + res.data.items.length >= res.data.total ? 'pointer-events-none text-gray-300' : 'text-gray-700 hover:bg-gray-50'}`} href={urlFor({ offset: String(offset + 25) })}>Next<ChevronRight size={15}/></Link></div></div>}
    </Card>
  </>;
}
