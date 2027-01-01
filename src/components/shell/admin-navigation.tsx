'use client';

import { NavigationLink as Link } from '@/components/ui/navigation-link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AppWindow, Banknote, Building2, CreditCard, Globe2, LayoutDashboard, LifeBuoy, Megaphone, Palette, Settings2, Shield, ShoppingCart } from 'lucide-react';
import { cn } from '@/lib/format';
import { PlatformIcon } from '@/components/icons/icon-system';
import { SupportUnreadBadge } from '@/components/support/support-live';
import { MobileMenu } from '@/components/ui/mobile-menu';

const icons = { dashboard: LayoutDashboard, merchants: Building2, subscriptions: CreditCard, transactions: ShoppingCart, payouts: Banknote, themes: Palette, apps: AppWindow, domains: Globe2, support: LifeBuoy, announcements: Megaphone, settings: Settings2, security: Shield };
export interface AdminNavItem { href: string; label: string; icon: keyof typeof icons; badge?: number }
export function AdminNavigation({ items, mobile = false }: { items: AdminNavItem[]; mobile?: boolean }) {
  const pathname = usePathname();
  const initialErrors=items.find((item)=>item.icon==='security')?.badge??0;
  const canViewErrorLogs=items.some((item)=>item.icon==='security');
  const [liveErrors,setLiveErrors]=useState(initialErrors);
  useEffect(()=>{
    if(!canViewErrorLogs)return;
    let active=true;
    const refresh=async()=>{
      try{const response=await fetch('/api/admin/error-count',{cache:'no-store'});if(!response.ok)return;const data=await response.json() as {count?:unknown};if(active&&typeof data.count==='number')setLiveErrors(Math.max(0,data.count));}catch{}
    };
    const viewport = window.matchMedia('(width < 48rem)');
    const refreshVisible = () => {
      if (document.visibilityState === 'visible' && viewport.matches === mobile) void refresh();
    };
    refreshVisible();
    const timer = setInterval(refreshVisible, 5000);
    viewport.addEventListener('change', refreshVisible);
    window.addEventListener('focus', refreshVisible);
    return () => {
      active = false;
      clearInterval(timer);
      viewport.removeEventListener('change', refreshVisible);
      window.removeEventListener('focus', refreshVisible);
    };
  },[canViewErrorLogs, mobile]);
  const list = <ul className="space-y-1">{items.map(({ href, label, icon, badge = 0 }) => {
    const Icon = icons[icon];
    const displayBadge=icon==='security'?liveErrors:badge;
    const badgeDescription='new errors';
    const active = href === '/admin' ? pathname === href : pathname.startsWith(href);
    return <li key={href}><Link href={href} aria-current={active ? 'page' : undefined} className={cn('flex min-h-11 items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium',active ? 'bg-brand-100 text-brand-700' : 'text-gray-700 hover:bg-gray-100')}><PlatformIcon glyph={Icon} size="sm"/><span className="min-w-0 flex-1">{label}</span>{icon === 'support' ? <SupportUnreadBadge /> : displayBadge>0&&<span title={`${displayBadge} ${badgeDescription}`} aria-label={`${displayBadge} ${badgeDescription}`} className={cn('rounded-full px-1.5 py-0.5 text-[10px] font-bold tabular-nums',icon==='security'?'bg-red-100 text-red-800':'bg-[#ffe3d6] text-[#aa4428]')}>{displayBadge>=10?'10+':displayBadge}</span>}</Link></li>;
  })}</ul>;
  if (!mobile) return <nav aria-label="Platform administration" className="hidden flex-1 overflow-y-auto px-3 py-2 md:block">{list}</nav>;
  return <MobileMenu label="admin navigation" anchorToHeader panelClassName="absolute left-3 top-full z-50 mt-2 max-h-[calc(100dvh-5rem-env(safe-area-inset-bottom))] w-72 max-w-[calc(100vw-1.5rem)] overflow-y-auto overscroll-contain rounded-xl border border-gray-200 bg-white p-2 shadow-xl">
    <nav aria-label="Platform administration">{list}</nav>
  </MobileMenu>;
}
