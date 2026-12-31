'use client';

import { useEffect, useRef, useState } from 'react';
import { Search } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { switchStore } from '@/app/actions';
import type { StoreSummary } from '@/lib/session';
import { NavigationLink as Link } from '@/components/ui/navigation-link';
import { SETTINGS_PAGES } from './nav';

const groups = [
  { name: 'Store administration', segments: ['general', 'plan', 'billing', 'users', 'locations'] },
  { name: 'Selling and fulfillment', segments: ['payments', 'checkout', 'shipping', 'taxes', 'markets', 'domains', 'policies'] },
  { name: 'Content and tools', segments: ['brand', 'notifications', 'languages', 'metafields', 'files', 'gift-cards'] },
];

function segment(href: string) {
  return href.split('/')[2] ?? 'general';
}

export function SettingsNav({ store, stores }: { store: StoreSummary; stores: StoreSummary[] }) {
  const pathname = usePathname();
  const [query, setQuery] = useState('');
  const rail = useRef<HTMLElement>(null);
  const normalized = query.trim().toLowerCase();
  const matches = SETTINGS_PAGES.filter(item => [item.label, segment(item.href)].some(value => value.toLowerCase().includes(normalized)));
  const active = SETTINGS_PAGES.find(item => pathname === item.href || item.href !== '/settings' && pathname.startsWith(item.href + '/'));

  const activeHref = active?.href;

  useEffect(() => {
    const scroller = rail.current;
    if (!scroller) return;
    function showActive() {
      const link = scroller?.querySelector('[aria-current="page"]');
      if (!scroller || !link || scroller.scrollWidth <= scroller.clientWidth) return;
      const item = link.getBoundingClientRect();
      const viewport = scroller.getBoundingClientRect();
      const left = item.left - viewport.left - 8;
      const right = item.right - viewport.right + 8;
      if (left < 0) scroller.scrollLeft += left;
      else if (right > 0) scroller.scrollLeft += right;
    }
    showActive();
    const observer = new ResizeObserver(showActive);
    observer.observe(scroller);
    return () => observer.disconnect();
  }, [activeHref, normalized]);

  return <aside className="min-w-0 rounded-2xl border border-[#e7dcd2] bg-[#fffaf4] lg:sticky lg:top-6">
    {stores.length > 1 && <form action={switchStore} key={store.id} className="space-y-2 border-b border-[#efe5da] p-3">
      <input type="hidden" name="returnTo" value="settings"/>
      <label className="block text-xs font-semibold text-stone-700">Store
        <select name="storeId" defaultValue={store.id} className="mt-1 w-full rounded-lg border border-[#e7dcd2] bg-white p-2 text-sm">
          {stores.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
      </label>
      <button type="submit" className="text-xs font-semibold text-[#8e4830] hover:underline">Switch store</button>
    </form>}
    <label className="relative m-3 block">
      <Search size={16} className="pointer-events-none absolute left-3 top-3 text-stone-500" aria-hidden="true"/>
      <input type="search" value={query} onChange={event => setQuery(event.target.value)} aria-label="Search settings" placeholder="Search settings"
        className="min-h-10 w-full rounded-lg border border-[#e7dcd2] bg-white pl-9 pr-2 text-sm focus:outline-[#a86043]"/>
    </label>
    <nav ref={rail} tabIndex={0} aria-label="Settings"
      className="flex gap-1 overflow-x-auto overscroll-x-contain p-2 pt-0 [scrollbar-width:thin] lg:block lg:max-h-[calc(100dvh-14rem)] lg:space-y-3 lg:overflow-y-auto">
      {groups.map(group => {
        const items = matches.filter(item => group.segments.includes(segment(item.href)));
        if (!items.length) return null;
        return <div key={group.name} className="shrink-0">
          <h2 className="hidden px-2 py-1.5 text-[11px] font-semibold uppercase tracking-wider text-stone-600 lg:block">{group.name}</h2>
          <ul className="flex gap-1 lg:block lg:space-y-0.5">{items.map(item => <li key={item.href}>
            <Link href={item.href} aria-current={active?.href === item.href ? 'page' : undefined}
              className="flex min-h-10 items-center gap-2.5 rounded-lg px-2 py-2 text-sm font-medium text-[#574538] hover:bg-[#f9ede2] aria-[current=page]:bg-[#f2d6c5] aria-[current=page]:font-semibold aria-[current=page]:text-[#5e2e1e] max-lg:min-h-11 max-lg:whitespace-nowrap"
              onNavigate={() => setQuery('')}>
              <item.icon className="size-[17px] shrink-0" aria-hidden="true"/>{item.label}
            </Link>
          </li>)}</ul>
        </div>;
      })}
      {!matches.length && <p role="status" className="px-2 py-3 text-sm text-stone-600">No matching settings.</p>}
    </nav>
  </aside>;
}
