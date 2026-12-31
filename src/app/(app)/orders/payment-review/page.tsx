import Link from 'next/link';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import { EmptyState, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { getContext } from '@/lib/session';
import { api } from '@/lib/api';

export const metadata = { title: 'Payment review' };

const explanations: Record<string, string> = {
  missing_payment: 'No settled payment record found',
  multiple_payments: 'Multiple settled payments for this order',
  method: 'Payment method is missing or differs',
  currency: 'Order and payment currencies differ',
  amount: 'Order and payment amounts differ',
  excess_refund: 'Refunds exceed the payment',
  status: 'Payment status conflicts with recorded amounts',
  refund_records: 'PayPal refund receipts disagree with the payment',
  pending_refund: 'Waiting for refund confirmation',
};

type Provider = 'paypal' | 'stripe';
const names = { paypal: 'PayPal', stripe: 'Stripe' };
type Report = {
  checked: number; flagged: number; limit: number; offset: number;
  totals: { provider: Provider; currency: string; orders: number; gross: string; refunds: string; net: string }[];
  items: { id: string; number: number; placed: string; provider: Provider | null; issues: string[] }[];
};

// Preserve exact cents even when the sum exceeds JavaScript's safe integer range.
function amount(cents: string) {
  const digits = cents.padStart(3, '0');
  return BigInt(digits.slice(0, -2)).toLocaleString('en-US') + '.' + digits.slice(-2);
}

export default async function PaymentReview({ searchParams }: { searchParams: Promise<{ offset?: string }> }) {
  const [{ store }, { offset }] = await Promise.all([getContext(), searchParams]);
  const start = offset && /^\d{1,9}$/.test(offset) ? Number(offset) : 0;
  const result = await api<Report>(`/stores/${store.id}/orders/payment-review?offset=${start}&limit=20`);
  return <div className="mx-auto min-w-0 max-w-5xl space-y-5 pb-10 [overflow-wrap:anywhere]">
    <Link href="/orders" className="inline-flex min-h-11 items-center gap-2 text-sm font-medium"><ArrowLeft size={16}/>Orders</Link>
    <PageHeader title="Payment review" description="Compare all recorded Stripe and PayPal payments with orders. This report uses KwikPages records and does not contact providers or change balances."/>
    {result.ok ? <Results report={result.data}/> : <ErrorState message={describeApiError(result.status, result.error)}/>}
  </div>;
}

function Results({ report }: { report: Report }) {
  const { checked, flagged, totals, items, offset, limit } = report;
  if (!checked) return <EmptyState title="No online payments to review" description="Settled online payments will appear here. Manual payments are excluded."/>;
  const href = (n: number) => `/orders/payment-review?offset=${n}`;
  return <>
    <dl className="grid grid-cols-3 gap-2 rounded-xl border border-gray-200 bg-white p-3 sm:p-5">
      {([['Checked', checked], ['Matched', checked - flagged], ['To review', flagged]] as const).map(([label, value]) =>
        <div key={label} className="min-w-0"><dt className="text-xs text-gray-600">{label}</dt>
          <dd className="mt-1 text-lg font-semibold tabular-nums sm:text-2xl">{value.toLocaleString('en-US')}</dd></div>)}
    </dl>
    {totals.length > 0 && <section>
      <h2 className="font-semibold">Matched payments</h2>
      <p className="mt-1 text-sm text-gray-600">Totals exclude flagged orders. Net shows payments less refunds, before fees and disputes.</p>
      <div role="region" aria-label="Totals by provider and currency" tabIndex={0}
        className="mt-3 flex max-w-full snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 sm:grid sm:grid-cols-2 lg:grid-cols-3">
        {totals.map(row => <article key={row.provider + row.currency} className="min-w-0 shrink-0 basis-[90%] snap-start rounded-xl border border-gray-200 bg-white p-4">
          <h3 className="text-sm font-semibold">{names[row.provider]} · {row.currency}</h3>
          <p className="mt-1 text-xs text-gray-500">{row.orders} {row.orders === 1 ? 'order' : 'orders'}</p>
          <dl className="mt-4 space-y-2 text-sm tabular-nums">
            {([['Payments', row.gross], ['Refunds', row.refunds], ['Net', row.net]] as const).map(([label, cents]) =>
              <div key={label} className="flex flex-wrap justify-between gap-x-2 last:border-t last:border-gray-100 last:pt-2 last:font-semibold">
                <dt>{label}</dt><dd>{amount(cents)}</dd>
              </div>)}
          </dl>
        </article>)}
      </div>
    </section>}
    {!flagged ? <p role="status" className="rounded-xl bg-emerald-50 p-4 text-sm text-emerald-900">All checked records match.</p> :
      <section>
        <h2 className="font-semibold">Orders to review</h2>
        <p className="mt-1 text-sm text-gray-600">Check the original payment or refund in your provider dashboard before taking action.</p>
        <ul className="mt-3 divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
          {items.map(item => <li key={item.id}>
            <Link href={`/orders/${item.id}`} className="flex items-center justify-between gap-2 p-4 hover:bg-gray-50">
              <div className="min-w-0 text-sm">
                <p className="font-semibold">Order #{item.number}{item.provider && ' · ' + names[item.provider]}</p>
                <time dateTime={item.placed} className="text-xs text-gray-500">{new Date(item.placed).toLocaleDateString('en-US', { dateStyle: 'medium', timeZone: 'UTC' })} UTC</time>
                {item.issues.map(issue => <p key={issue} className="mt-1 text-amber-900">{explanations[issue] ?? 'Check the payment details'}</p>)}
              </div><ChevronRight className="shrink-0" size={18}/>
            </Link>
          </li>)}
        </ul>
        <nav aria-label="Payment review pages" className="mt-3 flex flex-wrap items-center justify-between gap-2 text-sm">
          {offset > 0 && <Link className="py-3 underline" href={href(items.length ? Math.max(0, offset - limit) : 0)}>{items.length ? 'Previous' : 'Return to first page'}</Link>}
          {items.length > 0 && <span>{offset + 1}–{offset + items.length} of {flagged}</span>}
          {offset + items.length < flagged && <Link className="py-3 underline" href={href(offset + limit)}>Next</Link>}
        </nav>
      </section>}
  </>;
}
