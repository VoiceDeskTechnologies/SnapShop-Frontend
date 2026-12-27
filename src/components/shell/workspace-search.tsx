'use client';

import { NavigationLink as Link } from '@/components/ui/navigation-link';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

type Destination = { label: string; href: string };

export function WorkspaceSearch({ pages, admin = false }: { pages: Destination[]; admin?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const router = useRouter();
  function open() {
    dialog.current?.showModal();
    input.current?.focus();
  }
  useEffect(() => {
    const handle = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k' && !document.querySelector('dialog[open],[aria-modal="true"]')) {
        e.preventDefault();
        open();
      }
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, []);
  const term = query.trim();
  const results = pages.filter(p => p.label.toLowerCase().includes(term.toLowerCase()));
  const search = pages.filter(p => (admin ? ['/admin/merchants'] : ['/products', '/orders', '/customers']).includes(p.href));
  const links = term ? [...results, ...search.map(p => ({
    href: p.href + '?q=' + encodeURIComponent(term), label: 'Search ' + p.label.toLowerCase() + ' for “' + term + '”',
  }))] : results;
  return <>
    <button type="button" onClick={open} aria-label="Search workspace" aria-haspopup="dialog" aria-keyshortcuts="Control+k Meta+k"
      className="flex h-10 min-w-10 max-w-md flex-1 cursor-pointer items-center gap-2 rounded-xl border border-black/5 bg-stone-100 px-3 text-sm text-stone-600 hover:bg-stone-200">
      <Search className="size-4 shrink-0"/><span className="hidden truncate min-[375px]:block">Search</span>
      <kbd className="ml-auto hidden rounded-md border border-stone-200 bg-white px-2 py-0.5 text-xs lg:block">Ctrl K</kbd>
    </button>
    <dialog ref={dialog} onClose={() => setQuery('')} onClick={e => { if (e.target === e.currentTarget) dialog.current?.close(); }}
      aria-label="Workspace search" className="fixed inset-x-0 top-[8dvh] mx-auto max-h-[82dvh] w-[min(34rem,92vw)] rounded-2xl bg-white text-gray-900 shadow-2xl backdrop:bg-black/40">
      <div>
        <form className="flex items-center gap-3 border-b border-gray-200 px-4" onSubmit={e => {
          e.preventDefault();
          if (links[0]) { dialog.current?.close(); router.push(links[0].href); }
        }}>
          <Search size={18}/><input ref={input} type="search" value={query} maxLength={100} onChange={e => setQuery(e.target.value)}
            aria-label="Search pages and records" placeholder={admin ? 'Find an admin page or merchant' : 'Find pages, orders or products'}
            className="min-w-0 flex-1 py-4 text-base focus-visible:shadow-none focus-visible:outline-none"/>
          <button type="button" className="grid size-11 place-items-center" aria-label="Close search" onClick={() => dialog.current?.close()}><X size={18}/></button>
        </form>
        <nav aria-label="Search results" className="max-h-[55dvh] overflow-y-auto overscroll-contain p-2">
          {links.map(({ label, href }) => <Link key={href} href={href} onClick={() => dialog.current?.close()}
            className="flex min-h-11 items-center justify-between gap-3 rounded-lg px-3 text-sm font-medium first:bg-brand-50 hover:bg-stone-100 focus-visible:bg-brand-100">
            <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span><ArrowUpRight className="size-4 shrink-0 text-stone-500"/>
          </Link>)}
          {!links.length && <p role="status" className="p-4 text-sm text-gray-600">No pages match this search.</p>}
        </nav>
      </div>
    </dialog>
  </>;
}
