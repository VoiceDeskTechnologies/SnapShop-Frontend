import Link from 'next/link';
import { CollectionTable, type CollectionRow } from '@/components/products/collection-table';
import { ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export const metadata = { title: 'Collections' };

export default async function CollectionsPage({ searchParams }: { searchParams: Promise<{ q?: string; deleted?: string; error?: string }> }) {
  const [{ store }, query] = await Promise.all([getContext(), searchParams]);
  const result = await api<{ items: CollectionRow[] }>(`/stores/${store.id}/collections`);
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Collections" actions={<Link href="/collections/new"
        className="inline-flex min-h-9 items-center rounded-md bg-[#2b232d] px-3.5 text-sm font-semibold text-white hover:bg-[#433647]">Create collection</Link>} />
      {query.deleted && <p role="status" className="mb-3 rounded-md bg-emerald-50 p-3 text-sm text-emerald-800">Collection deleted.</p>}
      {query.error && <p role="alert" className="mb-3 rounded-md bg-red-50 p-3 text-sm text-red-700">Could not delete collection ({query.error}).</p>}
      {result.ok ? <CollectionTable collections={result.data.items} initialQuery={query.q ?? ''} /> : <ErrorState message={describeApiError(result.status, result.error)} />}
    </div>
  );
}
