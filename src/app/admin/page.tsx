import Link from 'next/link';
import { Building2, Globe2, ShoppingBag, Store, ArrowUpRight } from 'lucide-react';
import { api } from '@/lib/api';
import { Card, EmptyState, ErrorState, PageHeader } from '@/components/ui/ui';
import { PlatformGrowthChart } from '@/components/platform-growth-chart';

type Overview = { days: number; metrics: { totalMerchants: number; activeStores: number; newMerchants30d: number; totalOrders: number; domainsPending: number }; series: { date:string;merchants:number;stores:number }[]; recentMerchants: { id: string; email: string; full_name: string | null; created_at: string }[] };
export default async function AdminOverviewPage({ searchParams }: { searchParams: Promise<{ days?: string }> }) {
  const query = await searchParams;
  const days = [7,30,90,365].includes(Number(query.days)) ? Number(query.days) : 30;
  const result = await api<Overview>(`/platform/overview?days=${days}`);
  const chartData = result.ok ? result.data.series.map((point) => ({ ...point, date: point.date.slice(5) })) : [];
  return <>
    <PageHeader title="Admin Overview" description="Platform-wide insights and activity." actions={<div className="flex rounded-lg border border-gray-200 bg-white p-1 text-xs">{[7,30,90,365].map((value) => <Link key={value} href={`/admin?days=${value}`} className={`rounded-md px-2.5 py-1.5 ${days===value?'bg-brand-100 font-semibold text-brand-700':'text-gray-500 hover:bg-gray-50'}`}>{value===365?'12 mo':`${value} days`}</Link>)}</div>} />
    {!result.ok ? <ErrorState message={result.status === 403 ? 'Your platform role does not include dashboard access.' : 'Platform overview could not be loaded.'} /> : <>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {[
          { label: 'Total merchants', value: result.data.metrics.totalMerchants, note: `+${result.data.metrics.newMerchants30d} in the last ${days} days`, icon: Building2 },
          { label: 'Active stores', value: result.data.metrics.activeStores, note: 'Across all merchant organizations', icon: Store },
          { label: 'Subscription revenue', value: 'Not connected', note: 'Billing provider is not configured', icon: ShoppingBag },
          { label: 'Total orders', value: result.data.metrics.totalOrders, note: 'Merchant order records, not platform revenue', icon: ShoppingBag },
          { label: 'Domains pending', value: result.data.metrics.domainsPending, note: 'Awaiting DNS verification', icon: Globe2 },
        ].map(({ label, value, note, icon: Icon }) => <Card key={label}><div className="flex items-center justify-between"><p className="text-sm text-gray-500">{label}</p><Icon className="size-5 text-brand-600" aria-hidden /></div><p className="mt-2 text-3xl font-semibold">{value.toLocaleString()}</p><p className="mt-1 text-xs text-gray-500">{note}</p></Card>)}
      </div>
      <div className="mt-4 grid gap-4 xl:grid-cols-[minmax(0,1.6fr)_minmax(260px,.8fr)]"><Card><div className="mb-3"><h2 className="font-semibold">Platform growth</h2><p className="mt-1 text-xs text-gray-500">New merchant organizations and active stores created over {days} days.</p></div>{chartData.length ? <PlatformGrowthChart data={chartData}/> : <EmptyState title="No growth data" description="New merchant and store registrations will appear here."/>}</Card><Card><h2 className="mb-3 font-semibold">Quick actions</h2><div className="space-y-2">{([['View all merchants','/admin/merchants'],['Manage themes','/admin/themes'],['View support tickets','/admin/support'],['Platform settings','/admin/settings']] as [string,string][]).map(([label,href])=><Link key={href} href={href} className="flex items-center justify-between rounded-lg border border-gray-100 px-3 py-3 text-sm font-medium hover:border-brand-200 hover:bg-brand-50">{label}<ArrowUpRight className="size-4 text-gray-400"/></Link>)}</div></Card></div>
      <Card className="mt-4"><div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Recently registered merchants</h2><Link href="/admin/merchants" className="text-sm text-brand-700 hover:underline">View merchants</Link></div>
        {result.data.recentMerchants.length === 0 ? <EmptyState title="No merchants yet" description="New merchant accounts will appear here."/> : <div className="overflow-x-auto"><table className="w-full min-w-[500px] text-left text-sm"><thead className="text-xs text-gray-500"><tr><th className="pb-2 font-medium">Merchant</th><th className="pb-2 font-medium">Email</th><th className="pb-2 font-medium">Joined</th></tr></thead><tbody>{result.data.recentMerchants.map((merchant) => <tr key={merchant.id} className="border-t border-gray-100"><td className="py-3 font-medium">{merchant.full_name ?? 'Unnamed account'}</td><td className="py-3">{merchant.email}</td><td className="py-3 text-gray-500">{new Date(merchant.created_at).toLocaleDateString()}</td></tr>)}</tbody></table></div>}
      </Card>
    </>}
  </>;
}
