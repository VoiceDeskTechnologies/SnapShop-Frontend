import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';
import { ArrowDownLeft, ArrowUpRight, Banknote, CircleHelp, Clock3, CreditCard, Settings2 } from 'lucide-react';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';
import { Badge, Card, ErrorState, PageHeader } from '@/components/ui/ui';

type CurrencyBalance = {
  currency: string;
  total_earnings_cents: string;
  available_cents: string;
  pending_cents: string;
  reserved_cents: string;
  paid_out_cents: string;
  refund_deductions_cents: string;
  chargeback_deductions_cents: string;
  processing_fees_cents: string;
  platform_fees_cents: string;
  other_adjustments_cents: string;
  negative_balance_cents: string;
};
type LedgerTransaction = { id: string; event_type: string; provider_reference: string | null; order_id: string | null; currency: string; occurred_at: string; debit_cents: string; credit_cents: string };
type Payout = { id: string; amount_cents: string; fee_cents: string; currency: string; status: string; provider_reference: string | null; failure_reason: string | null; expected_arrival_at: string | null; paid_at: string | null; created_at: string; masked_label: string };
type Overview = { providerConfigured: boolean; currencies: CurrencyBalance[]; schedule: { frequency: string; weekday: number | null; monthday: number | null; next_run_at: string | null } | null; destination: { masked_label: string; verification_status: string } | null };

const tabs = [
  ['overview', 'Overview'], ['transactions', 'Transactions'], ['history', 'Payout history'], ['settings', 'Settings'],
] as const;
type Tab = (typeof tabs)[number][0];
function money(cents: string | number, currency: string) {
  return new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(Number(cents) / 100);
}
function date(value: string | null) {
  return value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';
}
function pretty(value: string) { return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase()); }

export default async function PayoutsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [{ store }, query] = await Promise.all([getContext(), searchParams]);
  const settings = await api<{ values: Record<string, unknown> }>(`/stores/${encodeURIComponent(store.id)}/settings/payments`);
  if (!settings.ok || !(settings.data.values.payment_snap_enabled === true || settings.data.values.payment_snap_enabled === 'true')) notFound();

  const candidate = query.tab;
  const tab: Tab = typeof candidate === 'string' && tabs.some(([key]) => key === candidate) ? candidate as Tab : 'overview';
  const tabHref = (next: Tab) => next === 'overview' ? '/payouts' : `/payouts?tab=${next}`;
  const [overviewResult, transactionsResult, historyResult, capabilitiesResult] = await Promise.all([
    api<Overview>(`/stores/${encodeURIComponent(store.id)}/payouts/overview`),
    tab === 'transactions' ? api<{ transactions: LedgerTransaction[] }>(`/stores/${encodeURIComponent(store.id)}/payouts/transactions`) : Promise.resolve(null),
    tab === 'history' ? api<{ payouts: Payout[] }>(`/stores/${encodeURIComponent(store.id)}/payouts/history`) : Promise.resolve(null),
    api<{ enabled: boolean; provider: { manualPayouts: boolean; scheduledPayouts: boolean; payoutDestinations: boolean; reconciliation: boolean } }>(`/stores/${encodeURIComponent(store.id)}/payouts/capabilities`),
  ]);
  const overview = overviewResult.ok ? overviewResult.data : null;
  const providerReady = capabilitiesResult.ok && (capabilitiesResult.data.provider.manualPayouts || capabilitiesResult.data.provider.scheduledPayouts);

  return <div className="space-y-6">
    <PageHeader title="Payouts & Finance" description="Review Snap Payments balances, ledger activity and payout status." actions={<Badge value={providerReady ? 'provider connected' : 'setup required'} />} />
    <div className="flex gap-1 overflow-x-auto border-b border-gray-200" role="tablist" aria-label="Payouts and finance">
      {tabs.map(([key, label]) => <Link key={key} href={tabHref(key)} role="tab" aria-selected={tab === key} className={`shrink-0 whitespace-nowrap border-b-2 px-4 py-3 text-sm font-medium ${tab === key ? 'border-brand-600 text-brand-700' : 'border-transparent text-gray-500 hover:text-gray-800'}`}>{label}</Link>)}
    </div>
    {!providerReady && <div className="flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950"><CircleHelp className="mt-0.5 size-5 shrink-0"/><div><p className="font-semibold">Snap Payments provider setup is required</p><p className="mt-1 leading-5">The merchant finance workspace is enabled, but card processing and payouts are not connected. No funds or payout totals are estimated from orders. Connect an approved Snap Payments provider before payout controls can be used.</p><Link href="/settings/payments" className="mt-2 inline-flex font-semibold underline">Review payment setup</Link></div></div>}

    {tab === 'overview' && <>
      {!overviewResult.ok ? <ErrorState message="Finance ledger could not be loaded."/> : overview?.currencies.length ? <div className="space-y-5">{overview.currencies.map((balance) => <section key={balance.currency} className="space-y-4">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-gray-500">{balance.currency} balance</h2>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <BalanceCard label="Available" value={money(balance.available_cents, balance.currency)} icon={<Banknote className="size-4"/>}/>
          <BalanceCard label="Pending" value={money(balance.pending_cents, balance.currency)} icon={<Clock3 className="size-4"/>}/>
          <BalanceCard label="Reserved" value={money(balance.reserved_cents, balance.currency)} icon={<ArrowUpRight className="size-4"/>}/>
          <BalanceCard label="Paid out" value={money(balance.paid_out_cents, balance.currency)} icon={<ArrowDownLeft className="size-4"/>}/>
        </div>
        <Card><h3 className="font-semibold">Earnings breakdown</h3><dl className="mt-4 grid gap-x-8 gap-y-3 text-sm sm:grid-cols-2 lg:grid-cols-3">{([
          ['Total earnings', balance.total_earnings_cents], ['Refund deductions', balance.refund_deductions_cents], ['Chargeback deductions', balance.chargeback_deductions_cents], ['Processing fees', balance.processing_fees_cents], ['SnapShop fees', balance.platform_fees_cents], ['Other adjustments', balance.other_adjustments_cents], ['Negative balance', balance.negative_balance_cents],
        ] as [string, string][]).map(([label, amount]) => <div key={label} className="flex justify-between gap-3 border-b border-gray-100 pb-2"><dt className="text-gray-600">{label}</dt><dd className="font-medium tabular-nums">{money(amount, balance.currency)}</dd></div>)}</dl></Card>
      </section>)}</div> : <Card><div className="flex gap-3"><Banknote className="mt-0.5 size-5 shrink-0 text-gray-400"/><div><h2 className="font-semibold">No Snap Payments ledger activity</h2><p className="mt-1 text-sm leading-5 text-gray-600">Balances appear here after an approved Snap Payments provider records transactions in the finance ledger. Stripe and PayPal account balances remain with those providers.</p></div></div></Card>}
    </>}

    {tab === 'transactions' && <Card><h2 className="font-semibold">Ledger transactions</h2><p className="mt-1 text-sm text-gray-500">Entries recorded by Snap Payments, including refunds, fees and adjustments.</p>{transactionsResult && !transactionsResult.ok ? <div className="mt-4"><ErrorState message="Ledger transactions could not be loaded."/></div> : transactionsResult?.data.transactions.length ? <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[620px] text-left text-sm"><thead className="text-xs uppercase tracking-wide text-gray-500"><tr><th className="py-2">Type</th><th>Date</th><th>Reference</th><th className="text-right">Debit</th><th className="text-right">Credit</th></tr></thead><tbody className="divide-y divide-gray-100">{transactionsResult.data.transactions.map((entry) => <tr key={entry.id}><td className="py-3 font-medium">{pretty(entry.event_type)}</td><td className="py-3 text-gray-600">{date(entry.occurred_at)}</td><td className="py-3 text-gray-600">{entry.provider_reference ?? (entry.order_id ? `Order ${entry.order_id.slice(0, 8)}` : '—')}</td><td className="py-3 text-right tabular-nums">{money(entry.debit_cents, entry.currency)}</td><td className="py-3 text-right tabular-nums">{money(entry.credit_cents, entry.currency)}</td></tr>)}</tbody></table></div> : <p className="mt-4 rounded-lg bg-gray-50 p-4 text-sm text-gray-600">No ledger transactions have been recorded.</p>}</Card>}

    {tab === 'history' && <Card><h2 className="font-semibold">Payout history</h2><p className="mt-1 text-sm text-gray-500">Payout requests and their provider reported status.</p>{historyResult && !historyResult.ok ? <div className="mt-4"><ErrorState message="Payout history could not be loaded."/></div> : historyResult?.data.payouts.length ? <div className="mt-4 overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm"><thead className="text-xs uppercase tracking-wide text-gray-500"><tr><th className="py-2">Requested</th><th>Destination</th><th>Status</th><th>Expected arrival</th><th className="text-right">Amount</th></tr></thead><tbody className="divide-y divide-gray-100">{historyResult.data.payouts.map((payout) => <tr key={payout.id}><td className="py-3">{date(payout.created_at)}</td><td>{payout.masked_label}</td><td>{pretty(payout.status)}</td><td>{date(payout.expected_arrival_at)}</td><td className="text-right font-medium tabular-nums">{money(payout.amount_cents, payout.currency)}</td></tr>)}</tbody></table></div> : <p className="mt-4 rounded-lg bg-gray-50 p-4 text-sm text-gray-600">No Snap Payments payouts have been recorded.</p>}</Card>}

    {tab === 'settings' && <div className="grid gap-5 lg:grid-cols-2"><Card><div className="flex items-center gap-3"><Settings2 className="size-5 text-gray-500"/><h2 className="font-semibold">Payout schedule</h2></div><p className="mt-3 text-sm leading-5 text-gray-600">Automatic payout timing will be available when an approved Snap Payments provider supports merchant schedules.</p><p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">{overview?.schedule ? `${pretty(overview.schedule.frequency)} schedule` : 'No schedule configured'}</p></Card><Card><div className="flex items-center gap-3"><CreditCard className="size-5 text-gray-500"/><h2 className="font-semibold">Payout destination</h2></div><p className="mt-3 text-sm leading-5 text-gray-600">Bank account setup is handled securely by the payout provider. SnapShop will only show a masked destination label returned by that provider.</p><p className="mt-3 rounded-lg bg-gray-50 p-3 text-sm text-gray-600">{overview?.destination ? `${overview.destination.masked_label} · ${pretty(overview.destination.verification_status)}` : 'No payout destination connected'}</p></Card><Card className="lg:col-span-2"><h2 className="font-semibold">Other payment providers</h2><p className="mt-1 text-sm leading-5 text-gray-600">Stripe and PayPal remain separate merchant accounts. Their balances, settlement schedules, and bank details are managed in their own dashboards.</p><Link href="/settings/payments" className="mt-3 inline-flex text-sm font-semibold text-brand-700 hover:underline">Open payment settings</Link></Card></div>}
  </div>;
}

function BalanceCard({ label, value, icon }: { label: string; value: string; icon: ReactNode }) {
  return <Card><div className="flex items-center justify-between text-gray-500"><span className="text-sm">{label}</span>{icon}</div><p className="mt-3 text-2xl font-semibold tabular-nums text-gray-900">{value}</p></Card>;
}
