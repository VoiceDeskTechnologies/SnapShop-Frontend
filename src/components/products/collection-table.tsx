'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Search, Tags } from 'lucide-react';
import { Badge, Card } from '@/components/ui/ui';

export type CollectionRow = {
  id: string;
  title: string;
  handle: string;
  status: 'draft' | 'active';
  product_count: number;
  updated_at: string;
  image_asset_id: string | null;
};

const pageSize = 15;
const date = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeZone: 'UTC' });
const filters = [['all', 'All'], ['active', 'Active'], ['draft', 'Draft']] as const;

export function CollectionTable({ collections, initialQuery }: { collections: CollectionRow[]; initialQuery: string }) {
  const [query, setQuery] = useState(initialQuery);
  const [status, setStatus] = useState<(typeof filters)[number][0]>('all');
  const [sort, setSort] = useState('updated');
  const [page, setPage] = useState(0);
  const normalized = query.trim().toLowerCase();
  const matches = collections.filter(item =>
    (status === 'all' || item.status === status) && [item.title, item.handle].some(value => value.toLowerCase().includes(normalized)));
  if (sort === 'title') matches.sort((first, second) => first.title.localeCompare(second.title));
  if (sort === 'products') matches.sort((first, second) => second.product_count - first.product_count || first.title.localeCompare(second.title));
  const currentPage = Math.min(page, Math.max(0, Math.ceil(matches.length / pageSize) - 1));
  const offset = currentPage * pageSize;

  return (
    <Card className="overflow-hidden !p-0">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 px-3 py-2.5">
        <div role="group" aria-label="Filter collections by status" className="flex flex-wrap gap-1">
          {filters.map(([value, label]) => <button key={value} type="button" aria-pressed={status === value}
            onClick={() => { setStatus(value); setPage(0); }}
            className="min-h-9 rounded-md px-2.5 text-[13px] font-medium text-gray-700 hover:bg-gray-100 aria-pressed:bg-[#f8e7e0] aria-pressed:text-[#743623]">{label}</button>)}
        </div>
        <div className="flex min-w-0 max-w-full flex-wrap items-center gap-2 sm:flex-nowrap">
          <label className="flex min-w-36 flex-1 items-center gap-2 rounded-md border border-gray-300 px-2.5 focus-within:ring-2 focus-within:ring-brand-500/50">
            <Search size={15} className="text-gray-500" aria-hidden="true" />
            <input type="search" aria-label="Search collections" placeholder="Search collections" maxLength={100}
              value={query} onChange={event => { setQuery(event.target.value); setPage(0); }}
              className="min-w-0 flex-1 border-0 bg-transparent py-2 text-[13px] !outline-none !ring-0 !shadow-none" />
          </label>
          <select aria-label="Sort collections" value={sort} onChange={event => { setSort(event.target.value); setPage(0); }}
            className="rounded-md border border-gray-300 bg-white px-2 py-2 text-[13px]">
            <option value="updated">Recently updated</option><option value="title">Title A–Z</option><option value="products">Most products</option>
          </select>
        </div>
      </div>

      {matches.length > 0 ? <>
        <div role="region" aria-label="Collections table" tabIndex={0} className="overflow-x-auto overscroll-x-contain">
          <table className="w-full min-w-[550px] table-fixed text-left text-[13px]">
            <thead className="border-b border-gray-200 bg-[#f5f4f7] text-xs text-gray-600">
              <tr><th scope="col" className="w-[43%] px-3 py-2.5 font-medium">Title</th><th scope="col" className="px-3 py-2.5 font-medium">Products</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Product conditions</th><th scope="col" className="px-3 py-2.5 font-medium">Status</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Updated</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {matches.slice(offset, offset + pageSize).map(collection => (
                <tr key={collection.id} className="hover:bg-[#fcfaf9]">
                  <th scope="row" className="px-3 py-2.5 font-medium">
                    <Link href={`/collections/${collection.id}`} className="flex items-center gap-2.5 hover:text-brand-700 hover:underline">
                      {collection.image_asset_id ? (
                        <Image unoptimized src={`/collections/${collection.id}/image/${collection.image_asset_id}`} alt="" width={36} height={36}
                          className="size-9 shrink-0 rounded-md border border-gray-200 object-cover" />
                      ) : (
                        <span className="grid size-9 shrink-0 place-items-center rounded-md border border-gray-200 bg-[#f7f5f8] text-gray-600"><Tags size={15} aria-hidden="true" /></span>
                      )}
                      {collection.title}
                    </Link>
                  </th>
                  <td className="px-3 py-2.5">{collection.product_count}</td>
                  <td className="px-3 py-2.5">Manual</td>
                  <td className="px-3 py-2.5"><Badge value={collection.status} /></td>
                  <td className="px-3 py-2.5 text-xs text-gray-600">{date.format(new Date(collection.updated_at))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <footer className="flex flex-wrap items-center justify-between gap-2 border-t border-gray-200 px-3 py-2 text-xs text-gray-600">
          <p role="status">Showing {offset + 1}–{Math.min(offset + pageSize, matches.length)} of {matches.length} {matches.length === 1 ? 'collection' : 'collections'}</p>
          {matches.length > pageSize && <div className="flex">
            <button type="button" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)} aria-label="Previous page"
              className="grid size-9 place-items-center rounded-l-md border border-gray-300 hover:bg-gray-50 disabled:opacity-40"><ChevronLeft size={15} /></button>
            <button type="button" disabled={offset + pageSize >= matches.length} onClick={() => setPage(currentPage + 1)} aria-label="Next page"
              className="grid size-9 place-items-center rounded-r-md border border-l-0 border-gray-300 hover:bg-gray-50 disabled:opacity-40"><ChevronRight size={15} /></button>
          </div>}
        </footer>
      </> : (
        <div className="px-4 py-10 text-center">
          <h2 className="text-sm font-semibold">{collections.length ? 'No collections found' : 'Create your first collection'}</h2>
          <p className="mt-1 text-sm text-gray-600">{collections.length ? 'Try a different search or status.' : 'Group products to help customers browse your store.'}</p>
        </div>
      )}
    </Card>
  );
}
