import Link from 'next/link';
import { api } from '@/lib/api';
import { Card, ErrorState, PageHeader } from '@/components/ui/ui';

type Merchants = { merchants: { merchant_id: string; full_name: string | null; email: string; created_at: string; account_status: string | null; store_id: string | null; store_name: string | null; store_slug: string | null; store_status: string | null }[] };
type Access={permissions:string[]};
export default async function AdminMerchantsPage({ searchParams }: { searchParams: Promise<{ q?: string; status?: string }> }) {
  const query = await searchParams;
  const q = query.q ?? '';
  const status = ['active','suspended'].includes(query.status ?? '') ? query.status! : 'all';
  const [result,access] = await Promise.all([api<Merchants>(`/platform/merchants?q=${encodeURIComponent(q)}&accountStatus=${status}`),api<Access>('/platform/me')]);
  const canManage=access.ok&&access.data.permissions.includes('platform.merchants.manage');
  return <><PageHeader title="Merchants" description="Merchant accounts and their registered stores." actions={<div className="flex gap-2"><Link href="/admin/merchants/export" className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm font-semibold hover:bg-gray-50">Export CSV</Link>{canManage&&<Link href="/admin/merchants/new" className="rounded-lg bg-brand-500 px-3 py-2 text-sm font-semibold text-brand-foreground">Add Merchant</Link>}</div>} />
    <Card className="mb-4 !p-3"><div className="flex flex-wrap items-center justify-between gap-3"><div className="flex max-w-full shrink-0 overflow-x-auto whitespace-nowrap rounded-lg bg-gray-100 p-1">{([['all','All merchants'],['active','Active'],['suspended','Suspended']] as const).map(([key,label])=><Link key={key} href={`/admin/merchants?status=${key}${q?`&q=${encodeURIComponent(q)}`:''}`} aria-current={status===key?'page':undefined} className={`rounded-md px-3 py-2 text-xs font-semibold transition ${status===key?'bg-white text-gray-900 shadow-sm':'text-gray-500 hover:text-gray-900'}`}>{label}</Link>)}</div><form action="/admin/merchants" className="snap-filters w-full max-w-md"><input type="hidden" name="status" value={status}/><input name="q" defaultValue={q} placeholder="Name, email or store" aria-label="Search merchants by name, email or store" className="snap-query rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm"/><button className="rounded-lg bg-brand-500 px-4 py-2 text-sm font-semibold text-brand-foreground shadow-sm transition hover:bg-brand-600">Search</button></form></div></Card>
    {!result.ok ? <ErrorState message={result.status === 403 ? 'Your platform role does not include merchant access.' : 'Merchants could not be loaded.'} /> : <Card><div className="overflow-x-auto"><table className="hidden w-full min-w-[900px] text-left text-sm xl:table"><thead className="text-xs text-gray-500"><tr><th className="pb-3">Merchant</th><th>Email</th><th>Store</th><th>Account</th><th>Store status</th><th>Joined</th><th/></tr></thead><tbody>{result.data.merchants.map((row, i) => <tr key={`${row.merchant_id}:${row.store_id ?? i}`} className="border-t border-gray-100"><td className="py-3 font-medium">{row.full_name ?? 'Unnamed account'}</td><td>{row.email}</td><td>{row.store_name ?? 'No store'}</td><td><span className={`rounded-full px-2 py-1 text-xs ${row.account_status==='suspended'?'bg-rose-50 text-rose-700':'bg-emerald-50 text-emerald-700'}`}>{row.account_status ?? 'active'}</span></td><td><span className="rounded-full bg-gray-100 px-2 py-1 text-xs">{row.store_status ?? '—'}</span></td><td className="text-gray-500">{new Date(row.created_at).toLocaleDateString()}</td><td><Link href={`/admin/merchants/${row.merchant_id}`} className="font-semibold text-brand-700 hover:underline">Manage</Link></td></tr>)}</tbody></table>
      <ul className="divide-y divide-gray-200 xl:hidden">
        {result.data.merchants.map((row,index) => <li key={row.merchant_id + (row.store_id ?? index)} className="py-4 first:pt-0 last:pb-0">
          <Link href={`/admin/merchants/${row.merchant_id}`} className="block text-sm font-semibold hover:underline">
            {row.full_name || row.store_name || row.email}
            <span className="block text-xs font-normal text-gray-600">{row.email}</span>
          </Link>
          <div className="my-3 flex flex-wrap gap-2 text-xs">
            <span className="rounded-lg bg-stone-100 p-2">Account &middot; {row.account_status ?? 'active'}</span>
            {row.store_status && <span className="rounded-lg bg-stone-100 p-2">Store &middot; {row.store_status}</span>}
          </div>
          {row.store_id && <Link href={`/admin/stores/${row.store_id}`} className="block py-2 text-sm font-medium text-brand-700 hover:underline">{row.store_name || 'View store'}</Link>}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-gray-600">
            <span>Joined {new Date(row.created_at).toLocaleDateString()}</span>
            <Link href={`/admin/merchants/${row.merchant_id}`} className="rounded-lg border border-gray-200 px-3 py-3 font-semibold text-gray-900">Manage</Link>
          </div>
        </li>)}
      </ul>
      {result.data.merchants.length === 0 && <p className="py-10 text-center text-sm text-gray-500">No matching merchants.</p>}</div></Card>}
  </>;
}
