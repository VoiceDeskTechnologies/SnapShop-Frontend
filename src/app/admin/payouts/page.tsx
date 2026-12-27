import { api } from '@/lib/api';
import { Badge, Card, EmptyState, ErrorState, PageHeader } from '@/components/ui/ui';
import Link from 'next/link';

type Payout = { id: string; store_id: string; store_name: string; merchant_email: string; amount_cents: string; fee_cents: string; currency: string; status: string; provider_reference: string | null; failure_reason: string | null; created_at: string; submitted_at: string | null; expected_arrival_at: string | null; paid_at: string | null; masked_label: string };
type Result = { payouts: Payout[]; page: number; pageSize: number };
const date = (value: string | null) => value ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value)) : '—';
const money = (amount: string, currency: string) => new Intl.NumberFormat(undefined, { style: 'currency', currency }).format(Number(amount) / 100);
export default async function AdminPayoutsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string; page?: string }> }) {
  const query = await searchParams;
  const page = Math.max(1, Number(query.page) || 1);
  const q = query.q ?? '';
  const status = query.status ?? 'all';
  const result = await api<Result>(`/platform/payouts?q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}&page=${page}`);
  return <>
    <PageHeader title="Finance / Payouts" description="Review payout records reported by the Snap Payments provider." actions={<Badge value="provider setup required"/>}/>
    <Card className="mt-5"><form className="snap-filters" role="search"><input name="q" defaultValue={q} placeholder="Search payouts" aria-label="Merchant, email or payout ID" className="snap-query rounded-lg border border-gray-200 px-3 py-2 text-sm"/><select name="status" defaultValue={status} aria-label="Filter by payout status" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"><option value="all">All statuses</option>{['scheduled','processing','submitted','paid','failed','rejected','cancelled','on_hold'].map((value)=><option key={value} value={value}>{value.replaceAll('_',' ')}</option>)}</select><button className="rounded-lg bg-[#FFA07A] px-4 py-2 text-sm font-semibold text-[#3b251d]">Search</button></form>
      {!result.ok ? <div className="mt-5"><ErrorState message="Payout records could not be loaded."/></div> : result.data.payouts.length === 0 ? <div className="mt-5"><EmptyState title="No payout records" description="Payout requests will appear here after an approved Snap Payments provider records them."/></div> : <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[850px] text-left text-sm"><thead className="text-xs uppercase tracking-wide text-gray-500"><tr><th className="py-2">Merchant</th><th>Payout ID</th><th>Created</th><th>Destination</th><th>Status</th><th>Provider reference</th><th className="text-right">Amount</th></tr></thead><tbody className="divide-y divide-gray-100">{result.data.payouts.map((payout)=><tr key={payout.id}><td className="py-3"><span className="font-medium">{payout.store_name}</span><span className="block text-xs text-gray-500">{payout.merchant_email}</span></td><td className="font-mono text-xs">{payout.id}</td><td>{date(payout.created_at)}</td><td>{payout.masked_label}</td><td className="capitalize">{payout.status.replaceAll('_',' ')}</td><td>{payout.provider_reference ?? '—'}</td><td className="text-right font-medium tabular-nums">{money(payout.amount_cents,payout.currency)}</td></tr>)}</tbody></table><div className="mt-4 flex justify-between border-t border-gray-100 pt-3 text-sm"><span className="text-gray-500">Showing up to 50 records</span><div className="flex gap-3">{page>1&&<Link href={`?q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}&page=${page-1}`} className="font-medium text-brand-700">Previous</Link>}<Link href={`?q=${encodeURIComponent(q)}&status=${encodeURIComponent(status)}&page=${page+1}`} className="font-medium text-brand-700">Next</Link></div></div></div>}
    </Card>
    <p className="mt-4 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-900">Payout balances, destinations and status changes must come from approved provider records and the finance ledger. Admins can review these records here; ledger balances cannot be edited from the dashboard.</p>
  </>;
}
