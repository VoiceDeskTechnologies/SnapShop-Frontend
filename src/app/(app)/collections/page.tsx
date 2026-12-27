import Link from 'next/link';
import { Badge, Button, Card, EmptyState, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export const metadata = { title: 'Collections' };
type CollectionRow = { id: string; title: string; handle: string; description: string; status: 'draft' | 'active'; product_count: number; updated_at: string };

export default async function CollectionsPage({ searchParams }: { searchParams: Promise<{ q?: string; deleted?: string; error?: string }> }) {
  const [{ store }, query] = await Promise.all([getContext(), searchParams]);
  const qs = new URLSearchParams(); if (query.q) qs.set('q', query.q);
  const result = await api<{ items: CollectionRow[] }>(`/stores/${store.id}/collections?${qs}`);
  return <>
    <PageHeader title="Collections" description="Group products to help customers browse your store." actions={<Link href="/collections/new" className="inline-flex items-center rounded-lg bg-brand-500 px-3.5 py-2 text-sm font-medium text-brand-foreground hover:bg-brand-hover">Create collection</Link>}/>
    {query.deleted && <p role="status" className="mb-4 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Collection deleted.</p>}
    {query.error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">Could not delete collection ({query.error}).</p>}
    <form className="mb-4 flex max-w-xl gap-2" role="search"><input name="q" defaultValue={query.q} placeholder="Search collections" aria-label="Search collections" className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2 text-sm"/><Button type="submit" variant="secondary">Search</Button></form>
    {!result.ok ? <ErrorState message={describeApiError(result.status, result.error)}/> : result.data.items.length === 0 ? <EmptyState title={query.q ? 'No collections found' : 'Create your first collection'} description={query.q ? 'Try a different search term.' : 'Build a curated group of products and publish it to your storefront.'} action={!query.q ? <Link href="/collections/new" className="mt-4 inline-flex rounded-lg bg-brand-500 px-3.5 py-2 text-sm font-medium text-brand-foreground">Create collection</Link> : undefined}/> : <Card className="overflow-hidden p-0"><div className="overflow-x-auto"><table className="w-full min-w-[600px] text-left text-sm"><thead className="border-b border-gray-200 bg-gray-50 text-xs text-gray-500"><tr><th className="px-5 py-3 font-medium">Collection</th><th className="px-5 py-3 font-medium">Products</th><th className="px-5 py-3 font-medium">Status</th><th className="px-5 py-3 font-medium">Last updated</th></tr></thead><tbody>{result.data.items.map((collection) => <tr key={collection.id} className="border-b border-gray-100 last:border-0 hover:bg-gray-50"><td className="px-5 py-4"><Link href={`/collections/${collection.id}`} className="font-semibold hover:text-brand-700">{collection.title}</Link><p className="mt-1 max-w-xl truncate text-xs text-gray-500">{collection.description || `/collections/${collection.handle}`}</p></td><td className="px-5 py-4">{collection.product_count}</td><td className="px-5 py-4"><Badge value={collection.status}/></td><td className="px-5 py-4 text-xs text-gray-500">{new Intl.DateTimeFormat('en', { dateStyle: 'medium' }).format(new Date(collection.updated_at))}</td></tr>)}</tbody></table></div></Card>}
  </>;
}
