import { ArrowDownRight, ArrowUpRight, Check, Circle, X } from 'lucide-react';
import Link from 'next/link';
import { dismissOptionalSetupTask } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { Badge, Card, EmptyState, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { SalesChart } from '@/components/sales-chart';
import { DateRangeFilter } from '@/components/date-range-filter';
import { api } from '@/lib/api';
import { dateRangeQuery, resolveDateRange } from '@/lib/date-range';
import { cn, formatCompact, formatDateTime, formatMoney } from '@/lib/format';
import { getContext } from '@/lib/session';

interface Overview {
  days: number;
  currency: string;
  metrics: Record<'totalSales' | 'orders' | 'visitors' | 'conversionRate', { value: number | null; change: number | null }>;
  series: { date: string; sales: number }[];
  previousSeries: { date: string; sales: number }[];
  recentOrders: { id: string; order_number: number; email: string | null; total_cents: number; currency: string; payment_status: string; fulfilment_status: string; placed_at: string }[];
  topProducts: { title: string; revenue: number; units: number }[];
  setupChecklist: { key: string; label: string; done: boolean; href: string; optional?: boolean }[];
}

function Delta({ change, suffix = '%' }: { change: number | null; suffix?: string }) {
  if (change === null) return <span className="text-xs text-gray-400">No prior data</span>;
  const up = change >= 0;
  const Icon = up ? ArrowUpRight : ArrowDownRight;
  return (
    <span className={cn('inline-flex items-center text-xs font-medium', up ? 'text-emerald-600' : 'text-red-600')}>
      <Icon className="size-3.5" aria-hidden /> {Math.abs(change)}
      {suffix}
    </span>
  );
}

export default async function HomePage({ searchParams }: { searchParams: Promise<{ days?: string; from?: string; to?: string }> }) {
  const ctx = await getContext();
  const sp = await searchParams;
  const range = resolveDateRange(sp);
  const { days } = range;
  const res = await api<Overview>(`/stores/${ctx.store.id}/overview?${dateRangeQuery(range)}`);
  const firstName = ctx.user.name?.split(' ')[0];

  const header = (
    <PageHeader
      title={firstName ? `Welcome back, ${firstName}` : 'Welcome back'}
      description={`Here's what's happening with ${ctx.store.name}.`}
      actions={<DateRangeFilter pathname="/dashboard" days={days} from={range.from} to={range.to} />}
    />
  );

  if (!res.ok) {
    return (
      <>
        {header}
        <ErrorState message={res.status === 403 ? 'Your role does not include access to store analytics.' : describeApiError(res.status, res.error)} />
      </>
    );
  }
  const o = res.data;
  const money = (c: number) => formatMoney(c, o.currency);
  const done = o.setupChecklist.filter((c) => c.done).length;
  const cards = [
    { label: 'Total sales', value: money(o.metrics.totalSales.value ?? 0), change: o.metrics.totalSales.change },
    { label: 'Orders', value: String(o.metrics.orders.value ?? 0), change: o.metrics.orders.change },
    { label: 'Visitors', value: formatCompact(o.metrics.visitors.value ?? 0), change: o.metrics.visitors.change },
    { label: 'Conversion rate', value: o.metrics.conversionRate.value === null ? '—' : `${o.metrics.conversionRate.value}%`, change: o.metrics.conversionRate.change, suffix: ' pts' },
  ];

  return (
    <>
      {header}
      <div role="region" aria-label="Store metrics" tabIndex={0} className="snap-metrics grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((c) => (
          <Card key={c.label}>
            <p className="text-sm text-gray-500">{c.label}</p>
            <p className="mt-1 text-2xl font-semibold">{c.value}</p>
            <div className="mt-1"><Delta change={c.change} suffix={c.suffix} /></div>
          </Card>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <h2 className="mb-3 font-semibold">Sales over time</h2>
          <SalesChart series={o.series} previous={o.previousSeries} currency={o.currency} />
        </Card>
        <Card>
          <h2 className="font-semibold">Setup checklist</h2>
          <p className="mb-3 text-sm text-gray-500">{done} of {o.setupChecklist.length} completed</p>
          <div className="mb-4 h-1.5 rounded-full bg-gray-100">
            <div className="h-full rounded-full bg-emerald-500" style={{ width: `${(done / Math.max(1, o.setupChecklist.length)) * 100}%` }} />
          </div>
          <ul className="space-y-3">
            {o.setupChecklist.map((item) => (
              <li key={item.key}>
                <div className="flex items-center gap-2">
                  <Link href={item.href} className="flex min-w-0 flex-1 items-center gap-2 text-sm hover:underline">
                    {item.done ? <Check className="size-4 rounded-full bg-emerald-500 p-0.5 text-white" aria-label="Done" /> : <Circle className="size-4 shrink-0 text-gray-300" aria-label="To do" />}
                    <span className={cn(item.done && 'text-gray-500')}>{item.label}</span>
                  </Link>
                  {item.optional && !item.done && <ActionForm action={dismissOptionalSetupTask} submitLabel="" hideSubmit resetOnSuccess={false}><input type="hidden" name="taskId" value={item.key}/><button type="submit" aria-label="Dismiss suggestion" title="Dismiss suggestion" className="rounded p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-700"><X className="size-3.5"/></button></ActionForm>}
                </div>
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Recent orders</h2>
            <Link href="/orders" className="text-sm text-brand-600 hover:underline">View all</Link>
          </div>
          {o.recentOrders.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500">No orders yet. Orders placed on your storefront will appear here.</p>
          ) : (
            <div className="overflow-x-auto" role="region" aria-label="Recent orders" tabIndex={0}><table className="w-full text-sm">
              <thead className="text-left text-xs text-gray-500">
                <tr><th className="pb-2 font-medium">Order</th><th className="pb-2 font-medium">Customer</th><th className="pb-2 font-medium">Total</th><th className="pb-2 font-medium">Status</th><th className="pb-2 font-medium">Date</th></tr>
              </thead>
              <tbody>
                {o.recentOrders.map((r) => (
                  <tr key={r.id} className="border-t border-gray-100">
                    <td className="py-2 font-medium">#{r.order_number}</td>
                    <td className="py-2">{r.email ?? 'Guest'}</td>
                    <td className="py-2">{formatMoney(r.total_cents, r.currency)}</td>
                    <td className="py-2"><Badge value={r.payment_status} /></td>
                    <td className="py-2 text-gray-500">{formatDateTime(r.placed_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table></div>
          )}
        </Card>
        <Card>
          <h2 className="mb-3 font-semibold">Top products</h2>
          {o.topProducts.length === 0 ? (
            <p className="py-6 text-center text-sm text-gray-500">Product performance appears once you have paid orders.</p>
          ) : (
            <ul className="space-y-3">
              {o.topProducts.map((p) => (
                <li key={p.title} className="flex items-center justify-between text-sm">
                  <span className="truncate">{p.title}<span className="block text-xs text-gray-400">{p.units} sold</span></span>
                  <span className="font-medium">{money(p.revenue)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
      {o.metrics.visitors.value === 0 && (
        <div className="mt-4">
          <EmptyState title="No visitor data yet" description="Visitors and conversion rate are calculated from storefront events. They will populate once your storefront receives traffic." />
        </div>
      )}
    </>
  );
}
