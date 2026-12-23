import Link from 'next/link';
import { Activity, ArrowDownRight, ArrowUpRight, BarChart3, CircleHelp, Radio, ShoppingBag } from 'lucide-react';
import { Card, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { DateRangeFilter } from '@/components/date-range-filter';
import { SalesChart } from '@/components/sales-chart';
import { ChannelChart, AverageOrderChart, ProductSalesChart } from '@/components/analytics/charts';
import { api } from '@/lib/api';
import { dateRangeLabel, dateRangeQuery, resolveDateRange } from '@/lib/date-range';
import { formatMoney } from '@/lib/format';
import { getContext } from '@/lib/session';

export const metadata = { title: 'Analytics overview' };
interface AnalyticsReport {
  currency?: string; days?: number;
  metrics?: { totalSalesCents: number; salesChange: number | null; orders: number; ordersChange: number | null; fulfilled: number; returningCustomerRate: number | null; averageOrderValueCents: number };
  series?: { date: string; sales: number; orders: number; averageOrderValue: number }[];
  previousSeries?: { date: string; sales: number; orders: number; averageOrderValue: number }[];
  breakdown?: { gross: number; discounts: number; shipping: number; tax: number; total: number };
  topProducts?: { title: string; units: number; salesCents: number }[];
  channels?: { source: string; visitors: number }[];
  paymentStatuses?: { status: string; count: number }[];
  sales?: { currency: string; paidOrders: number; partiallyRefundedOrders: number; orderValueCents: number }[];
  refundNote?: string;
}

function normalizeAnalytics(raw: AnalyticsReport, fallbackCurrency: string) {
  const currency = raw.currency ?? fallbackCurrency;
  const sales = raw.sales?.filter((row) => row.currency.trim() === currency.trim()) ?? [];
  const totalSalesCents = raw.metrics?.totalSalesCents ?? sales.reduce((sum, row) => sum + row.orderValueCents, 0);
  const orderCount = raw.metrics?.orders ?? sales.reduce((sum, row) => sum + row.paidOrders, 0);
  return {
    currency,
    metrics: raw.metrics ?? { totalSalesCents, salesChange: null, orders: orderCount, ordersChange: null, fulfilled: 0, returningCustomerRate: null, averageOrderValueCents: orderCount ? Math.round(totalSalesCents / orderCount) : 0 },
    series: raw.series ?? [], previousSeries: raw.previousSeries ?? [],
    breakdown: raw.breakdown ?? { gross: totalSalesCents, discounts: 0, shipping: 0, tax: 0, total: totalSalesCents },
    topProducts: raw.topProducts ?? [], channels: raw.channels ?? [],
    refundNote: raw.refundNote ?? 'Sales totals are based on recorded paid order values. Some report details may be unavailable until the analytics service is updated.',
  };
}

function MetricCard({ title, value, change, icon, points }: { title: string; value: string; change?: number | null; icon: React.ReactNode; points: number[] }) {
  const values = points.length ? points : [0, 0]; const min = Math.min(...values), max = Math.max(...values); const spread = max - min || 1;
  const line = values.map((point, index) => `${(index / Math.max(values.length - 1, 1)) * 100},${28 - ((point - min) / spread) * 24}`).join(' ');
  return <Card className="relative overflow-hidden p-4 sm:p-5"><div className="flex items-start justify-between gap-2"><p className="text-sm text-gray-600">{title}</p><span className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fff0e9] text-[#E97649]">{icon}</span></div><div className="mt-2 flex items-end justify-between gap-3"><div><p className="text-2xl font-semibold tracking-tight">{value}</p>{change !== undefined && <p className={`mt-1 flex items-center gap-1 text-xs font-medium ${change === null ? 'text-gray-500' : change >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>{change === null ? 'No previous period data' : <>{change >= 0 ? <ArrowUpRight size={14}/> : <ArrowDownRight size={14}/>} {Math.abs(change)}% vs previous</>}</p>}</div><svg viewBox="0 0 100 30" className="h-10 w-20 shrink-0" aria-hidden="true"><polyline points={line} fill="none" stroke="#85B7CB" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg></div></Card>;
}

function AnalyticsNav() {
  const tabs = [['Overview', '/analytics', BarChart3], ['Reports', '/analytics/reports', Activity], ['Live View', '/analytics/live-view', Radio]] as const;
  return <nav aria-label="Analytics pages" className="mb-5 flex gap-1 overflow-x-auto border-b border-gray-200">{tabs.map(([label, href, Icon]) => <Link key={href} href={href} aria-current={href === '/analytics' ? 'page' : undefined} className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-sm font-medium ${href === '/analytics' ? 'border-[#FFA07A] text-gray-900' : 'border-transparent text-gray-500 hover:text-gray-900'}`}><Icon size={16}/>{label}</Link>)}</nav>;
}

export default async function AnalyticsPage({ searchParams }: { searchParams: Promise<{ days?: string; from?: string; to?: string }> }) {
  const { store } = await getContext(); const query = await searchParams; const range = resolveDateRange(query);
  const result = await api<AnalyticsReport>(`/stores/${store.id}/analytics?${dateRangeQuery(range)}`);
  const data = result.ok ? normalizeAnalytics(result.data, store.currency) : null;
  return <>
    <PageHeader title="Analytics" description="See how your store is performing and what customers are doing." actions={<div className="flex flex-wrap items-center gap-2"><Link href="/analytics/reports" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"><BarChart3 size={16}/> Reports</Link><Link href="/analytics/live-view" className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-3 py-2 text-sm font-medium text-white hover:bg-black"><Radio size={15}/> Live View</Link><DateRangeFilter pathname="/analytics" days={range.days} from={range.from} to={range.to}/></div>}/>
    <AnalyticsNav/>
    {!result.ok ? <ErrorState message={describeApiError(result.status, result.error)}/> : !data ? <ErrorState message="Analytics data is temporarily unavailable."/> : <>
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs text-gray-500"><span className="rounded-full bg-gray-100 px-2.5 py-1 font-medium text-gray-700">{dateRangeLabel(range)}</span><span>Compared with the previous {range.days} days</span><span title={data.refundNote} className="inline-flex items-center gap-1"><CircleHelp size={13}/>Refund adjustments may be incomplete</span></div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard title="Total sales" value={formatMoney(data.metrics.totalSalesCents, data.currency)} change={data.metrics.salesChange} icon={<Activity size={17}/>} points={data.series.map((point) => point.sales)}/>
        <MetricCard title="Returning customer rate" value={data.metrics.returningCustomerRate === null ? '—' : `${data.metrics.returningCustomerRate}%`} icon={<Activity size={17}/>} points={data.series.map((point) => point.orders)}/>
        <MetricCard title="Orders fulfilled" value={String(data.metrics.fulfilled)} icon={<ShoppingBag size={17}/>} points={data.series.map((point) => point.orders)}/>
        <MetricCard title="Orders" value={String(data.metrics.orders)} change={data.metrics.ordersChange} icon={<ShoppingBag size={17}/>} points={data.series.map((point) => point.orders)}/>
      </div>
      <div className="mt-4 grid items-stretch gap-4 xl:grid-cols-[minmax(0,1.7fr)_minmax(300px,.8fr)]">
        <Card className="p-4 sm:p-5"><div className="mb-2 flex flex-wrap items-start justify-between gap-2"><div><h2 className="font-semibold">Total sales over time</h2><p className="mt-1 text-xs text-gray-500">{dateRangeLabel(range)} ? {data.metrics.orders} paid orders</p></div><p className="text-xl font-semibold">{formatMoney(data.metrics.totalSalesCents, data.currency)}{data.metrics.salesChange !== null && <span className={`ml-2 text-xs font-medium ${data.metrics.salesChange >= 0 ? 'text-emerald-700' : 'text-red-600'}`}>{data.metrics.salesChange >= 0 ? '?' : '?'} {Math.abs(data.metrics.salesChange)}%</span>}</p></div><SalesChart series={data.series} previous={data.previousSeries} currency={data.currency}/></Card>
        <Card className="p-4 sm:p-5"><h2 className="font-semibold">Total sales breakdown</h2><p className="mt-1 text-xs text-gray-500">Recorded order totals for this period</p><div className="mt-4 divide-y divide-gray-100">{[['Gross sales', data.breakdown.gross], ['Discounts', -data.breakdown.discounts], ['Net sales before refund adjustments', data.breakdown.gross - data.breakdown.discounts], ['Shipping charges', data.breakdown.shipping], ['Taxes', data.breakdown.tax], ['Total sales', data.breakdown.total]].map(([label, value]) => <div key={label} className={`flex items-center justify-between gap-3 py-3 text-sm ${label === 'Total sales' ? 'font-semibold' : 'text-gray-600'}`}><span>{label}</span><span className="tabular-nums">{formatMoney(Number(value), data.currency)}</span></div>)}</div><p className="mt-2 text-[11px] leading-4 text-gray-500">{data.refundNote}</p></Card>
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-3">
        <Card className="p-4 sm:p-5"><div className="flex items-center justify-between"><div><h2 className="font-semibold">Sales by channel</h2><p className="mt-1 text-xs text-gray-500">Store visits grouped by referrer</p></div><Link href="/analytics/reports?report=traffic_by_source" className="text-xs font-medium text-brand-700">View report</Link></div><ChannelChart data={data.channels}/></Card>
        <Card className="p-4 sm:p-5"><div className="mb-2"><h2 className="font-semibold">Average order value over time</h2><p className="mt-1 text-xl font-semibold">{formatMoney(data.metrics.averageOrderValueCents, data.currency)}</p></div><AverageOrderChart data={data.series} currency={data.currency}/></Card>
        <Card className="p-4 sm:p-5"><div className="mb-2 flex items-center justify-between"><div><h2 className="font-semibold">Total sales by product</h2><p className="mt-1 text-xs text-gray-500">Top products in {dateRangeLabel(range)}</p></div><Link href="/analytics/reports?report=sales_by_product" className="text-xs font-medium text-brand-700">View report</Link></div><ProductSalesChart data={data.topProducts} currency={data.currency}/></Card>
      </div>
    </>}
  </>;
}

