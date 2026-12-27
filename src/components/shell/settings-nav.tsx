'use client';

import { useEffect, useRef } from 'react';
import { SETTINGS_PAGES } from './nav';
import { NavigationLink as Link } from '@/components/ui/navigation-link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/format';

export function SettingsNav() {
  const pathname = usePathname();
  const rail = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const list = rail.current;
    const link = list?.querySelector('[aria-current="page"]');
    if (!list || !link) return;
    const rect = link.getBoundingClientRect();
    const bounds = list.getBoundingClientRect();
    if (rect.left < bounds.left || rect.right > bounds.right) list.scrollLeft += rect.left - bounds.left;
    if (rect.top < bounds.top || rect.bottom > bounds.bottom) list.scrollTop += rect.top - bounds.top;
  }, [pathname]);
  return <nav aria-label="Settings" className="xl:sticky xl:top-4 xl:w-56 xl:shrink-0 xl:self-start">
    <h2 className="mb-3 text-lg font-semibold">Settings</h2>
    <p className="mobile-swipe-hint">Swipe to explore settings</p>
    <ul ref={rail} className="flex gap-1 overflow-x-auto overscroll-x-contain [&>li]:shrink-0 pb-2 xl:max-h-[calc(100vh-8rem)] xl:flex-col xl:overflow-y-auto xl:pb-0" aria-label="Settings sections, scroll horizontally to explore" tabIndex={0}>
      {SETTINGS_PAGES.map((item) => {
        const active = item.href === '/settings' ? pathname === '/settings' : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return <li key={item.href}>
          <Link href={item.href} aria-current={active ? 'page' : undefined}
            className={cn('flex min-h-11 items-center gap-3 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium',
              active ? 'bg-brand-100 text-brand-700' : 'text-gray-700 hover:bg-gray-100')}>
            <item.icon className="size-[18px] shrink-0" aria-hidden />
            {item.label}
          </Link>
        </li>;
      })}
    </ul>
  </nav>;
}
