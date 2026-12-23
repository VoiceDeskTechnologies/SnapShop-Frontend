'use client';

import { ChevronDown, Eye, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { cn } from '@/lib/format';
import { MobileMenu } from '@/components/ui/mobile-menu';
import { SnapShopLogo } from '@/components/brand/snapshop-logo';
import { PlatformIcon } from '@/components/icons/icon-system';
import { NAV, SETTINGS_NAV } from './nav';
import { getStorefrontUrl } from '@/lib/storefront-url';

export function Sidebar({ openOrders, storefrontPublished, storeSlug, snapPaymentsEnabled }: {
  openOrders: number;
  storefrontPublished: boolean;
  storeSlug: string;
  snapPaymentsEnabled: boolean;
}) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [productsExpanded, setProductsExpanded] = useState(() => pathname.startsWith('/products') || pathname.startsWith('/collections'));
  const [appsExpanded, setAppsExpanded] = useState(() => pathname.startsWith('/apps'));
  const [analyticsExpanded, setAnalyticsExpanded] = useState(() => pathname.startsWith('/analytics'));
  const isActive = (href: string) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  const storefrontUrl = getStorefrontUrl(storeSlug);

  const link = (item: (typeof NAV)[number]) => (
    <li key={item.slug}>
      <div className="flex items-center gap-1">
        {item.slug === 'products' || item.slug === 'apps' || item.slug === 'analytics' ? <button type="button" onClick={() => item.slug === 'products' ? setProductsExpanded((value) => !value) : item.slug === 'apps' ? setAppsExpanded((value) => !value) : setAnalyticsExpanded((value) => !value)} aria-expanded={item.slug === 'products' ? productsExpanded : item.slug === 'apps' ? appsExpanded : analyticsExpanded} title={collapsed ? `${item.label} menu` : undefined} className={cn('flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium', (item.slug === 'products' ? pathname.startsWith('/products') || pathname.startsWith('/collections') : item.slug === 'apps' ? pathname.startsWith('/apps') : pathname.startsWith('/analytics')) ? 'bg-brand-100 text-brand-700' : 'text-gray-700 hover:bg-gray-100')}>
          <PlatformIcon glyph={item.icon} size="sm" className="shrink-0" /><span className={collapsed ? 'sr-only' : 'flex-1'}>{item.label}</span>{!collapsed && <ChevronDown className={cn('size-4 transition-transform', (item.slug === 'products' ? productsExpanded : item.slug === 'apps' ? appsExpanded : analyticsExpanded) && 'rotate-180')} />}
        </button> : <Link
          href={item.href}
          title={collapsed ? item.label : undefined}
          aria-current={isActive(item.href) ? 'page' : undefined}
          className={cn(
            'flex min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium',
            isActive(item.href) ? 'bg-brand-100 text-brand-700' : 'text-gray-700 hover:bg-gray-100',
          )}
        >
          <PlatformIcon glyph={item.icon} size="sm" className="shrink-0" />
          {!collapsed && <span className="flex-1">{item.label}</span>}
          {!collapsed && item.slug === 'orders' && openOrders > 0 && (
            <span className="rounded-full bg-gray-200 px-2 text-xs">{openOrders}</span>
          )}
        </Link>}
        {item.slug === 'online-store' && (
          storefrontPublished ? (
            <a
              href={storefrontUrl}
              aria-label={`Open ${storeSlug} storefront`}
              title="View your published store"
              className="grid size-9 shrink-0 place-items-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900 focus-visible:outline-2 focus-visible:outline-brand-600"
            >
              <Eye className="size-[18px]" aria-hidden="true" />
            </a>
          ) : (
            <button
              type="button"
              disabled
              aria-label="Publish your store to preview it"
              title="Publish your store to preview it"
              className="grid size-9 shrink-0 cursor-not-allowed place-items-center rounded-lg text-gray-300"
            >
              <Eye className="size-[18px]" aria-hidden="true" />
            </button>
          )
        )}
      </div>
      {item.slug === 'apps' && appsExpanded && !collapsed && <ul className="ml-9 mt-1 space-y-0.5 border-l border-[#f0e8e3] pl-2">
        {([["Explore Apps","/apps"],["Installed Apps","/apps/installed"],["Categories","/apps/categories"]] as const).map(([label,href])=><li key={href}><Link href={href} aria-current={pathname===href?'page':undefined} className={cn('block rounded-md px-2.5 py-1.5 text-[11px] font-medium',pathname===href?'bg-[#fff0e9] text-[#a94f32]':'text-gray-600 hover:bg-gray-50')}>{label}</Link></li>)}
      </ul>}
      {item.slug === 'products' && productsExpanded && !collapsed && <ul className="ml-9 mt-1 space-y-0.5 border-l border-[#f0e8e3] pl-2">{([['Products', '/products'], ['Collections', '/collections']] as const).map(([label, href]) => <li key={href}><Link href={href} aria-current={pathname.startsWith(href) ? 'page' : undefined} className={cn('block rounded-md px-2.5 py-1.5 text-[11px] font-medium', pathname.startsWith(href) ? 'bg-[#fff0e9] text-[#a94f32]' : 'text-gray-600 hover:bg-gray-50')}>{label}</Link></li>)}</ul>}
      {item.slug === 'analytics' && analyticsExpanded && !collapsed && <ul className="ml-9 mt-1 space-y-0.5 border-l border-[#f0e8e3] pl-2">{([['Overview', '/analytics'], ['Reports', '/analytics/reports'], ['Live View', '/analytics/live-view']] as const).map(([label, href]) => <li key={href}><Link href={href} aria-current={pathname === href ? 'page' : undefined} className={cn('block rounded-md px-2.5 py-1.5 text-[11px] font-medium', pathname === href ? 'bg-[#fff0e9] text-[#a94f32]' : 'text-gray-600 hover:bg-gray-50')}>{label}</Link></li>)}</ul>}
    </li>
  );

  return (
    <aside className={cn('hidden shrink-0 flex-col border-r border-gray-200 bg-white md:flex', collapsed ? 'w-[68px]' : 'w-60')}>
      <div className="flex h-14 items-center justify-between px-4">
        <Link href="/" aria-label="SnapShop home" title={collapsed ? 'SnapShop home' : undefined} className="flex items-center gap-2 text-gray-900">
          <SnapShopLogo
            markClassName="grid size-[34px] shrink-0 place-items-center rounded-[11px] bg-brand-500 text-brand-foreground [transform:rotate(-7deg)] [&_svg]:[transform:rotate(7deg)]"
            wordmarkClassName="font-extrabold tracking-[-1.5px]"
            dotClassName="text-brand-700"
            showWordmark={!collapsed}
          />
        </Link>
      </div>
      <nav aria-label="Main" className="flex-1 overflow-y-auto px-3 py-2">
        <ul className="space-y-0.5">{NAV.filter((item) => item.slug !== 'payouts' || snapPaymentsEnabled).map(link)}</ul>
        <ul className="mt-4 space-y-0.5 border-t border-gray-100 pt-4">{link(SETTINGS_NAV)}</ul>
      </nav>
      <button
        type="button"
        onClick={() => setCollapsed((c) => !c)}
        aria-label={collapsed ? 'Expand navigation' : 'Collapse navigation'}
        className="m-3 flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"
      >
        {collapsed ? <PanelLeftOpen className="size-[18px]" /> : <PanelLeftClose className="size-[18px]" />}
        {!collapsed && 'Collapse'}
      </button>
    </aside>
  );
}

export function MobileNav({ openOrders, storefrontPublished, storeSlug, snapPaymentsEnabled }: {
  openOrders: number;
  storefrontPublished: boolean;
  storeSlug: string;
  snapPaymentsEnabled: boolean;
}) {
  const pathname = usePathname();
  const [productsExpanded, setProductsExpanded] = useState(() => pathname.startsWith('/products') || pathname.startsWith('/collections'));
  const [appsExpanded, setAppsExpanded] = useState(() => pathname.startsWith('/apps'));
  const [analyticsExpanded, setAnalyticsExpanded] = useState(() => pathname.startsWith('/analytics'));
  const storefrontUrl = getStorefrontUrl(storeSlug);
  return (
    <MobileMenu label="main navigation" panelClassName="absolute left-0 top-full z-50 mt-2 max-h-[75vh] w-64 overflow-y-auto rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
      <nav aria-label="Main (mobile)">
        {[...NAV.filter((item) => item.slug !== 'payouts' || snapPaymentsEnabled), SETTINGS_NAV].map((item) => {
          const active = item.href === '/' ? pathname === '/' : pathname.startsWith(item.href);
          return <div key={item.slug} className="flex flex-wrap items-center gap-1">
            {item.slug === 'products' || item.slug === 'apps' || item.slug === 'analytics' ? <button type="button" onClick={() => item.slug === 'products' ? setProductsExpanded((value) => !value) : item.slug === 'apps' ? setAppsExpanded((value) => !value) : setAnalyticsExpanded((value) => !value)} aria-expanded={item.slug === 'products' ? productsExpanded : item.slug === 'apps' ? appsExpanded : analyticsExpanded} className={cn('flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-2 text-left text-sm font-medium', (item.slug === 'products' ? pathname.startsWith('/products') || pathname.startsWith('/collections') : item.slug === 'apps' ? pathname.startsWith('/apps') : pathname.startsWith('/analytics')) ? 'bg-brand-100 text-brand-700' : 'text-gray-700 hover:bg-gray-100')}>
              <PlatformIcon glyph={item.icon} size="sm" className="shrink-0"/><span className="flex-1">{item.label}</span><ChevronDown className={cn('size-4 transition-transform', (item.slug === 'products' ? productsExpanded : item.slug === 'apps' ? appsExpanded : analyticsExpanded) && 'rotate-180')}/>
            </button> : <Link href={item.href} aria-current={active ? 'page' : undefined}
              className={cn('flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium',
                active ? 'bg-brand-100 text-brand-700' : 'text-gray-700 hover:bg-gray-100')}>
              <PlatformIcon glyph={item.icon} size="sm" className="shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.slug === 'orders' && openOrders > 0 && <span className="rounded-full bg-gray-200 px-2 text-xs">{openOrders}</span>}
            </Link>}
            {item.slug === 'online-store' && (storefrontPublished
              ? <a href={storefrontUrl}
                  aria-label={`Open ${storeSlug} storefront`}
                  className="grid size-10 shrink-0 place-items-center rounded-lg text-gray-500 hover:bg-gray-100"><Eye className="size-[18px]" aria-hidden="true" /></a>
              : <button type="button" disabled aria-label="Publish your store to preview it" title="Publish your store to preview it"
                  className="grid size-10 shrink-0 place-items-center rounded-lg text-gray-300"><Eye className="size-[18px]" aria-hidden="true" /></button>)}
            {item.slug==='apps'&&appsExpanded&&<div className="ml-9 flex w-full flex-col border-l border-[#f0e8e3] pl-2">{([["Explore Apps","/apps"],["Installed Apps","/apps/installed"],["Categories","/apps/categories"]] as const).map(([label,href])=><Link key={href} href={href} aria-current={pathname===href?'page':undefined} className={cn('rounded-md px-2.5 py-2 text-xs font-medium',pathname===href?'bg-[#fff0e9] text-[#a94f32]':'text-gray-600 hover:bg-gray-50')}>{label}</Link>)}</div>}
            {item.slug==='analytics'&&analyticsExpanded&&<div className="ml-9 flex w-full flex-col border-l border-[#f0e8e3] pl-2">{([['Overview','/analytics'],['Reports','/analytics/reports'],['Live View','/analytics/live-view']] as const).map(([label,href])=><Link key={href} href={href} aria-current={pathname===href?'page':undefined} className={cn('rounded-md px-2.5 py-2 text-xs font-medium',pathname===href?'bg-[#fff0e9] text-[#a94f32]':'text-gray-600 hover:bg-gray-50')}>{label}</Link>)}</div>}
            {item.slug === 'products' && productsExpanded && <div className="ml-9 flex w-full flex-col border-l border-[#f0e8e3] pl-2">{([['Products', '/products'], ['Collections', '/collections']] as const).map(([label, href]) => <Link key={href} href={href} aria-current={pathname.startsWith(href) ? 'page' : undefined} className={cn('rounded-md px-2.5 py-2 text-xs font-medium', pathname.startsWith(href) ? 'bg-[#fff0e9] text-[#a94f32]' : 'text-gray-600 hover:bg-gray-50')}>{label}</Link>)}</div>}
          </div>;
        })}
      </nav>
    </MobileMenu>
  );
}
