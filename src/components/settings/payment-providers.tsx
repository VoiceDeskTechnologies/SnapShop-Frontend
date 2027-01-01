'use client';

import { useState, type ReactNode } from 'react';
import { Search, X } from 'lucide-react';
import { Card } from '@/components/ui/ui';

interface Provider {
  name: string;
  description: string;
  keywords?: string;
  status: string;
  active?: boolean;
  mark: ReactNode;
  action: ReactNode;
  accountDetails?: string;
}

export function PaymentProviders({ providers }: { providers: Provider[] }) {
  const [search, setSearch] = useState('');
  const terms = search.trim().toLowerCase().split(/\s+/);
  const matches = providers.filter(provider => {
    const content = [provider.name, provider.description, provider.keywords].join(' ').toLowerCase();
    return terms.every(term => content.includes(term));
  });

  return <Card className="overflow-hidden !p-0">
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 px-4 py-3 sm:px-5">
      <h2 className="font-semibold">Payment providers</h2>
      <div role="search" aria-label="Payment providers" className="relative w-full max-w-56">
        <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-stone-500" />
        <input type="search" aria-label="Search providers" placeholder="Search providers" value={search}
          onChange={event => setSearch(event.target.value)}
          className="min-h-10 w-full rounded-lg border border-stone-200 bg-stone-50 pl-9 pr-9 text-sm outline-none focus:border-brand-500 [&::-webkit-search-cancel-button]:hidden" />
        {search && <button type="button" aria-label="Clear provider search" onClick={() => setSearch('')}
          className="absolute inset-y-0 right-0 grid w-9 place-items-center text-stone-600 hover:text-stone-900"><X size={15} /></button>}
      </div>
    </div>
    {matches.length ? <ul className="divide-y divide-gray-100">
      {matches.map(provider => <li key={provider.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-2 gap-y-1 px-4 py-3.5 sm:gap-x-4 sm:px-5">
        <div className="flex min-h-10 min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
          {provider.mark}
          <h3 className="text-sm font-semibold">{provider.name}</h3>
          <span className={`rounded-full px-2 py-0.5 text-[10px] font-medium ${provider.active ? 'bg-emerald-50 text-emerald-800' : 'bg-stone-100 text-stone-700'}`}>{provider.status}</span>
        </div>
        <div className="justify-self-end">{provider.action}</div>
        <p className="col-span-2 text-xs leading-5 text-stone-600 sm:col-span-1 sm:ml-10 sm:text-sm">{provider.description}</p>
        {provider.accountDetails && <details className="col-span-2 text-xs text-stone-600 sm:ml-10">
          <summary className="cursor-pointer py-1 font-medium text-brand-700">Account details</summary>
          <p className="break-words pb-2 leading-5">{provider.accountDetails}</p>
        </details>}
      </li>)}
    </ul> : <p role="status" className="px-5 py-6 text-sm text-stone-600">No providers match your search.</p>}
  </Card>;
}
