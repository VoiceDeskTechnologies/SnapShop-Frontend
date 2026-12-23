import Link from 'next/link';
import { BarChart3, Radio } from 'lucide-react';
import { Card, ErrorState, PageHeader } from '@/components/ui/ui';
import { DateRangeFilter } from '@/components/date-range-filter';
import { api, type ApiResult } from '@/lib/api';
import { dateRangeLabel, dateRangeQuery, resolveDateRange } from '@/lib/date-range';
import { formatMoney } from '@/lib/format';
import { getContext } from '@/lib/session';

const reports = {
  sales_over_time: 'Sales over time', sales_by_product: 'Sales by product', orders: 'Orders',
  traffic_by_source: 'Traffic by source', conversion_funnel: 'Conversion funnel',
} as const;
type Report = keyof typeof reports;
type Row = Record<string, string | number | null>;
type Payload = { report: Report; rows: Row[] };

function cellValue(key: string, value: string | number | null, currency: string) {
  if (value === null) return '—';
  if (key.toLowerCase().includes('cents')) return formatMoney(Number(value), currency);
  if (key === 'date' && typeof value === 'string') return new Date(value).toLocaleDateString();
  if (key === 'paymentStatus' || key === 'fulfilmentStatus') return String(value).replaceAll('_', ' ');
  return typeof value === 'number' ? value.toLocaleString() : value;
}

export default async function ReportsPage({ searchParams }: { searchParams: Promise<{ report?: string; days?: string; from?: string; to?: string }> }) {
  const { store } = await getContext();
  const params = await searchParams;
  const report = Object.hasOwn(reports, params.report ?? '') ? params.report as Report : 'sales_over_time';
  const range = resolveDateRange(params);
  const query = new URLSearchParams({ ...Object.fromEntries(dateRangeQuery(range).split('&').filter(Boolean).map((part) => part.split('=') as [string,string])), report }).toString();
  const result: ApiResult<Payload> = await api<Payload>(`/stores/${store.id}/analytics/reports?${query}`);
  const rows = result.ok ? result.data.rows : [];
  const columns = rows.length ? Object.keys(rows[0]!) : report === 'sales_over_time' ? ['date','orders','salesCents'] : report === 'sales_by_product' ? ['product','units','salesCents'] : report === 'orders' ? ['order','date','currency','totalCents','paymentStatus','fulfilmentStatus'] : report === 'traffic_by_source' ? ['source','visitors','pageViews'] : ['step','visitors'];
  return <>
    <PageHeader title="Reports" description="Explore sales, products, orders, traffic, and conversion using your store data." actions={<div className="flex flex-wrap gap-2"><Link href="/analytics" className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">Overview</Link><Link href="/analytics/live-view" className="inline-flex items-center gap-2 rounded-lg bg-gray-900 px-3 py-2 text-sm text-white"><Radio size={15}/>Live View</Link><DateRangeFilter pathname="/analytics/reports" days={range.days} from={range.from} to={range.to} preserve={{ report }}/></div>}/>
    <nav aria-label="Analytics pages" className="mb-5 flex gap-1 border-b border-gray-200"><Link href="/analytics" className="inline-flex items-center gap-2 border-b-2 border-transparent px-3 py-2.5 text-sm text-gray-500"><BarChart3 size={16}/>Overview</Link><span className="border-b-2 border-[#FFA07A] px-3 py-2.5 text-sm font-medium">Reports</span><Link href="/analytics/live-view" className="px-3 py-2.5 text-sm text-gray-500">Live View</Link></nav>
    <Card className="mb-4 p-4"><div className="flex flex-wrap items-center justify-between gap-4"><div><h2 className="font-semibold">{reports[report]}</h2><p className="mt-1 text-sm text-gray-500">{dateRangeLabel(range)} · Up to 500 rows</p></div><form action="/analytics/reports" className="flex flex-wrap items-center gap-2"><input type="hidden" name="days" value={range.days}/>{range.from && <input type="hidden" name="from" value={range.from}/>} {range.to && <input type="hidden" name="to" value={range.to}/>}<label className="sr-only" htmlFor="report-select">Choose report</label><select id="report-select" name="report" defaultValue={report} className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm">{Object.entries(reports).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select><button className="rounded-lg bg-[#FFA07A] px-4 py-2 text-sm font-semibold text-white">Run report</button></form></div></Card>
    {!result.ok ? <ErrorState message={`Could not load this report (${result.error}).`}/> : <Card className="overflow-hidden"><div className="overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="bg-gray-50 text-xs uppercase tracking-wide text-gray-500"><tr>{columns.map((key)=><th key={key} className="px-4 py-3 font-semibold">{key.replace(/([A-Z])/g,' $1').replaceAll('_',' ')}</th>)}</tr></thead><tbody className="divide-y divide-gray-100">{rows.map((row,index)=><tr key={index} className="hover:bg-gray-50">{columns.map((key)=><td key={key} className="px-4 py-3 text-gray-700">{cellValue(key,row[key] ?? null,store.currency)}</td>)}</tr>)}</tbody></table></div>{rows.length===0&&<div className="px-5 py-12 text-center"><p className="font-medium text-gray-800">No data for this report yet</p><p className="mt-1 text-sm text-gray-500">Your report will fill in as orders and storefront visits are recorded.</p></div>}</Card>}
  </>;
}
