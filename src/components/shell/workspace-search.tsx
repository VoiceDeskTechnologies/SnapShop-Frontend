'use client';

import { NavigationLink as Link } from '@/components/ui/navigation-link';
import { ArrowUpRight, Search, X } from 'lucide-react';
import { useEffect, useEffectEvent, useId, useRef, useState } from 'react';
import { useMenuDismiss } from '@/components/ui/dropdown';
import { useRouter } from 'next/navigation';

type Destination = { label: string; href: string };

function searchLinks(pages: Destination[], query: string, recordPaths: readonly string[]) {
  const term = query.trim();
  const matches = pages.filter(page => page.label.toLowerCase().includes(term.toLowerCase()));
  if (!term) return matches;
  const recordSearches = pages.filter(page => recordPaths.includes(page.href)).map(page => ({
    href: page.href + '?q=' + encodeURIComponent(term),
    label: 'Search ' + page.label.toLowerCase() + ' for \u201c' + term + '\u201d',
  }));
  return [...matches, ...recordSearches];
}

function useSearchShortcut(open: () => void) {
  const activate = useEffectEvent(open);
  useEffect(() => {
    const handle = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k' && !document.querySelector('dialog[open],[aria-modal="true"]')) {
        event.preventDefault();
        activate();
      }
    };
    window.addEventListener('keydown', handle);
    return () => window.removeEventListener('keydown', handle);
  }, []);
}

export function WorkspaceSearch({ pages, admin = false }: { pages: Destination[]; admin?: boolean }) {
  return admin ? <AdminWorkspaceSearch pages={pages}/> : <MerchantWorkspaceSearch pages={pages}/>;
}

function MerchantWorkspaceSearch({ pages }: { pages: Destination[] }) {
  const root = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(-1);
  const router = useRouter();
  const links = searchLinks(pages, query, ['/products', '/orders', '/customers']);
  const selected = links[activeIndex];
  const optionId = (index: number) => listId + '-' + index;
  const activeId = open && selected ? optionId(activeIndex) : undefined;

  function close() {
    setOpen(false);
    setActiveIndex(-1);
  }
  function focusSearch() {
    input.current?.focus();
    setOpen(true);
  }
  function reset() {
    close();
    setQuery('');
  }
  useMenuDismiss(root, open, close);
  useSearchShortcut(focusSearch);
  useEffect(() => {
    if (activeId) document.getElementById(activeId)?.scrollIntoView({ block: 'nearest' });
  }, [activeId]);

  return <form ref={root} role="search" className="relative min-w-0 max-w-md flex-1" onSubmit={event => {
    event.preventDefault();
    if (!open) return;
    const result = selected ?? links[0];
    if (result) {
      reset();
      router.push(result.href);
    }
  }}>
    <div className="flex h-10 items-center gap-2 rounded-xl border border-black/5 bg-stone-100 px-2.5 text-stone-600 focus-within:border-brand-500 focus-within:bg-white sm:px-3">
      <Search className="size-4 shrink-0" aria-hidden="true"/>
      <input ref={input} type="search" role="combobox" aria-label="Search workspace" aria-autocomplete="list"
        aria-expanded={open} aria-controls={open ? listId : undefined} aria-activedescendant={activeId}
        aria-keyshortcuts="Control+k Meta+k" autoComplete="off" placeholder="Search" maxLength={100}
        className="min-w-0 flex-1 bg-transparent text-sm text-stone-900 outline-none [&::-webkit-search-cancel-button]:hidden"
        value={query} onFocus={() => setOpen(true)} onClick={() => setOpen(true)} onChange={event => {
          setQuery(event.target.value);
          setActiveIndex(-1);
          setOpen(true);
        }} onKeyDown={event => {
          if (event.nativeEvent.isComposing) return;
          if (event.key === 'Escape' && open) {
            event.preventDefault();
            close();
          } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            setOpen(true);
            if (links.length) setActiveIndex(index => event.key === 'ArrowDown'
              ? (index + 1) % links.length
              : index <= 0 ? links.length - 1 : index - 1);
          }
        }}/>
      {query
        ? <button type="button" aria-label="Clear search" className="grid size-7 shrink-0 place-items-center rounded hover:bg-stone-100"
          onClick={() => { setQuery(''); setActiveIndex(-1); focusSearch(); }}><X size={15}/></button>
        : <kbd aria-hidden="true" className="hidden shrink-0 rounded-md border border-stone-200 bg-white px-2 py-0.5 text-xs lg:block">Ctrl K</kbd>}
    </div>
    {open && <div className="absolute left-0 top-full z-40 mt-1.5 w-full min-w-40 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-xl">
      <ul id={listId} role="listbox" aria-label="Search suggestions" className="max-h-[min(50dvh,22rem)] overflow-y-auto overscroll-contain p-1.5">
        {links.map(({ label, href }, index) => <li key={href} role="presentation">
          <Link id={optionId(index)} role="option" aria-selected={index === activeIndex} tabIndex={-1}
            href={href} prefetch={false} onClick={reset}
            className="flex min-h-10 items-center justify-between gap-2 rounded-md px-2.5 py-2 text-sm font-medium text-stone-800 hover:bg-stone-100 aria-selected:bg-brand-50">
            <span className="min-w-0 [overflow-wrap:anywhere]">{label}</span><ArrowUpRight className="size-4 shrink-0 text-stone-500" aria-hidden="true"/>
          </Link>
        </li>)}
      </ul>
      {!links.length && <p role="status" className="px-3 pb-3 text-sm text-stone-600">No suggestions for this search.</p>}
    </div>}
  </form>;
}

function AdminWorkspaceSearch({ pages }: { pages: Destination[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const router = useRouter();
  function open() {
    dialog.current?.showModal();
    input.current?.focus();
  }
  useSearchShortcut(open);
  const links = searchLinks(pages, query, ['/admin/merchants']);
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
            aria-label="Search pages and records" placeholder="Find an admin page or merchant"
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
