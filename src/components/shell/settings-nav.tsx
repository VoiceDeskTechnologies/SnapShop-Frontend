'use client';

import { useState } from 'react';
import { ArrowLeft, ChevronDown, Search, Store } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { switchStore } from '@/app/actions';
import type { StoreSummary } from '@/lib/session';
import { NavigationLink as Link } from '@/components/ui/navigation-link';
import { SETTINGS_PAGES } from './nav';

const groups = [
  { name: 'Store administration', segments: ['general', 'plan', 'billing', 'users'] },
  { name: 'Selling and fulfillment', segments: ['payments', 'checkout', 'shipping', 'taxes', 'locations', 'markets', 'domains', 'notifications', 'policies'] },
  { name: 'Content and tools', segments: ['brand', 'languages', 'metafields', 'files', 'gift-cards'] },
];

function segment(href: string) {
  return href.split('/')[2] ?? 'general';
}

export function SettingsNav({ store, stores }: { store: StoreSummary; stores: StoreSummary[] }) {
  const pathname = usePathname();
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const normalized = query.trim().toLowerCase();
  const matches = SETTINGS_PAGES.filter(item => [item.label, segment(item.href)].some(value => value.toLowerCase().includes(normalized)));
  const active = SETTINGS_PAGES.find(item => pathname === item.href || item.href !== '/settings' && pathname.startsWith(item.href + '/'));
  const storeLabel = (
    <>
      <span className="grid size-7 shrink-0 place-items-center rounded-md bg-[#ffe7dc] text-[#863f2c]"><Store size={15} aria-hidden="true" /></span>
      <span className="min-w-0 flex-1 truncate">{store.name}</span>
    </>
  );

  return (
    <aside className="settings-rail">
      <button type="button" aria-expanded={expanded} aria-controls="merchant-settings-sections"
        onClick={() => setExpanded(value => !value)} className="settings-mobile-nav">
        {active?.label ?? 'Settings sections'} <ChevronDown size={16} aria-hidden="true" />
      </button>
      <div id="merchant-settings-sections" className="settings-rail-content" data-expanded={expanded}>
        {stores.length > 1 ? (
          <details className="settings-store-picker" key={store.id}>
            <summary className="settings-store-label cursor-pointer list-none">
              {storeLabel}<ChevronDown size={14} aria-hidden="true" />
            </summary>
            <form action={switchStore} className="space-y-2 px-3 pb-3">
              <input type="hidden" name="returnTo" value="settings" />
              <label className="block text-xs font-semibold">Store
                <select name="storeId" defaultValue={store.id} className="mt-1 w-full rounded-md border border-gray-300 bg-white p-2 text-sm">
                  {stores.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
                </select>
              </label>
              <button type="submit" className="min-h-9 text-xs font-semibold text-[#883e28] hover:underline">Switch store</button>
            </form>
          </details>
        ) : <div className="settings-store-label">{storeLabel}</div>}
        <label className="settings-search">
          <Search size={15} aria-hidden="true" />
          <input type="search" value={query} onChange={event => setQuery(event.target.value)}
            aria-label="Search settings" placeholder="Search settings" />
        </label>
        <nav aria-label="Settings" className="settings-nav-list">
          {groups.map(group => {
            const items = group.segments.flatMap(key => matches.filter(item => segment(item.href) === key));
            if (!items.length) return null;
            return (
              <div key={group.name} className="settings-nav-group">
                <h2 className="sr-only">{group.name}</h2>
                <ul>{items.map(item => (
                  <li key={item.href}>
                    <Link href={item.href} aria-current={active?.href === item.href ? 'page' : undefined}
                      className="settings-nav-link" onNavigate={() => { setExpanded(false); setQuery(''); }}>
                      <item.icon size={16} aria-hidden="true" />{item.label}
                    </Link>
                  </li>
                ))}</ul>
              </div>
            );
          })}
          {!matches.length && <p role="status" className="px-2 py-3 text-sm text-gray-600">No matching settings.</p>}
        </nav>
        <Link href="/dashboard" aria-label="Close settings" className="settings-exit">
          <ArrowLeft size={16} aria-hidden="true" /> Back to dashboard
        </Link>
      </div>
    </aside>
  );
}
