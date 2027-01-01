import Link from 'next/link';
import { ArrowLeft, ArrowUpRight, CreditCard, Info, Landmark } from 'lucide-react';
import { setSnapPaymentsEnabled } from '@/app/actions';
import { KwikPagesLogo } from '@/components/brand/kwikpages-logo';
import { Button, Card, ErrorState, PageHeader } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export const metadata = { title: 'KwikPay' };

export default async function KwikPayPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ store }, query] = await Promise.all([getContext(), searchParams]);
  const result = await api<{ values: Record<string, unknown> }>(`/stores/${encodeURIComponent(store.id)}/settings/payments`);
  if (!result.ok) return <ErrorState message="KwikPay settings could not be loaded." />;
  const workspace = result.data.values.payment_snap_enabled;
  const enabled = workspace === true || workspace === 'true';

  return <div className="space-y-5">
    <Link href="/settings/payments" className="inline-flex min-h-10 items-center gap-2 text-sm font-medium text-brand-700 hover:underline"><ArrowLeft size={16} aria-hidden="true" />Payments</Link>
    <PageHeader title="KwikPay" description="Review card processing setup, fees, and payouts." />
    {typeof query.snapError === 'string' && <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">KwikPay settings could not be saved ({query.snapError}).</p>}
    {query.snapSaved === '1' && <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">KwikPay workspace {enabled ? 'enabled' : 'disabled'}.</p>}
    <Card className="overflow-hidden !p-0">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0ded5] bg-[#fff5ef] px-4 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <span className="grid size-10 place-items-center rounded-xl border border-[#f0ded5] bg-white" aria-hidden="true"><KwikPagesLogo showWordmark={false} /></span>
          <div><h2 className="text-sm font-semibold">Card processing</h2><p className="mt-0.5 text-xs text-stone-600">Debit and credit cards</p></div>
        </div>
        <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-stone-700">Processor pending</span>
      </div>
      <div className="space-y-5 p-4 sm:p-6">
        <div className="flex items-start gap-2 rounded-xl border border-[#efded2] bg-[#fffbf8] p-3 text-sm text-stone-700">
          <Info size={17} className="mt-0.5 shrink-0 text-brand-700" aria-hidden="true" />
          <p>Card payments and payouts become available after an approved processor is connected and merchant onboarding is complete.</p>
        </div>
        <div>
          <h3 className="font-semibold">Proposed launch fees</h3>
          <dl className="mt-3 grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-gray-200 p-4">
              <dt className="text-xs font-medium text-stone-600">Card processing</dt>
              <dd className="mt-1 font-semibold">Processor cost</dd>
              <dd className="mt-1 text-xs leading-5 text-stone-600">The rate depends on the merchant country, currency, and processor agreement.</dd>
            </div>
            <div className="rounded-xl border border-gray-200 p-4">
              <dt className="text-xs font-medium text-stone-600">KwikPay fee</dt>
              <dd className="mt-1 text-xl font-semibold tabular-nums">0.35%</dd>
              <dd className="mt-1 text-xs leading-5 text-stone-600">Per successful card payment. No fixed KwikPay charge per transaction.</dd>
            </div>
          </dl>
          <p className="mt-3 text-xs leading-5 text-stone-600">On a JMD 5,000 payment, the proposed KwikPay fee is JMD 17.50. Processor charges are separate. Final rates are pending approval. No KwikPay fees are being charged.</p>
        </div>
        <div className="flex items-start gap-2 border-t border-stone-100 pt-4">
          <CreditCard className="mt-0.5 shrink-0 text-brand-700" size={17} aria-hidden="true" />
          <div><h3 className="text-sm font-semibold">Accepted payment methods</h3><p className="mt-1 text-xs text-stone-600">Available card networks and wallets will appear here after processor setup.</p></div>
        </div>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-stone-100 px-4 py-4 sm:px-6">
        <div className="flex items-center gap-2">
          <Landmark size={17} aria-hidden="true" className="text-brand-700" />
          <div><h3 className="text-sm font-semibold">Finance workspace</h3><p className="mt-0.5 text-xs text-stone-600">{enabled ? 'Visible in your dashboard' : 'Enable access to the payout ledger'}</p></div>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {enabled && <Link href="/payouts" className="inline-flex min-h-10 items-center gap-1 rounded-lg border border-stone-200 px-3 text-sm font-medium hover:bg-stone-50">View payouts <ArrowUpRight size={14} aria-hidden="true" /></Link>}
          <form action={setSnapPaymentsEnabled}>
            <input type="hidden" name="enabled" value={enabled ? 'false' : 'true'} />
            <Button variant={enabled ? 'secondary' : 'primary'}>{enabled ? 'Disable workspace' : 'Enable workspace'}</Button>
          </form>
        </div>
      </div>
    </Card>
  </div>;
}
