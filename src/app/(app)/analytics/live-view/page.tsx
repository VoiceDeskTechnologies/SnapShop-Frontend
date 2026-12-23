import Link from 'next/link';
import { Activity, BarChart3, Radio } from 'lucide-react';
import { LiveView } from '@/components/analytics/live-view';
import { ErrorState, PageHeader } from '@/components/ui/ui';
import { api, type ApiResult } from '@/lib/api';
import { getContext } from '@/lib/session';
import type { LiveViewData } from './actions';

export const metadata = { title: 'Live View analytics' };

export default async function LiveViewPage() {
  const { store } = await getContext();
  const result: ApiResult<LiveViewData> = await api<LiveViewData>(`/stores/${store.id}/analytics/live-view`);
  return <>
    <PageHeader title="Live View" description="See current storefront visitors and customer activity as it happens." actions={<div className="flex gap-2"><Link href="/analytics" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"><BarChart3 size={16}/>Overview</Link><Link href="/analytics/reports" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm"><Activity size={16}/>Reports</Link></div>}/>
    <nav aria-label="Analytics pages" className="mb-5 flex gap-1 border-b border-gray-200"><Link href="/analytics" className="px-3 py-2.5 text-sm text-gray-500">Overview</Link><Link href="/analytics/reports" className="px-3 py-2.5 text-sm text-gray-500">Reports</Link><span className="inline-flex items-center gap-2 border-b-2 border-[#FFA07A] px-3 py-2.5 text-sm font-medium"><Radio size={15}/>Live View</span></nav>
    {!result.ok ? <ErrorState message={`Could not load live analytics (${result.error}).`}/> : <LiveView initial={result.data} currency={store.currency}/>}
  </>;
}
