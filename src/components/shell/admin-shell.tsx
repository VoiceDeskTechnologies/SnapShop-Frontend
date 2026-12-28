import { WorkspaceSearch } from './workspace-search';
import type { ReactNode } from 'react';
import Link from 'next/link';
import { Dropdown } from '@/components/ui/dropdown';
import { redirect } from 'next/navigation';
import { ArrowLeft, LogOut, Shield, Store } from 'lucide-react';
import { signOut } from '@/app/actions';
import { switchAdminStore } from '@/app/admin/actions';
import { platformAppearanceKey, readPlatformAppearance } from '@/lib/platform-presentation';
import { platformSeasonAttributes } from '@/lib/platform-season';
import { PlatformParticles } from '@/components/platform-particles';
import { seasonPresets } from '@/lib/platform-presentation';
import { SnapShopLogo } from '@/components/brand/snapshop-logo';
import { api } from '@/lib/api';
import { getIdentity } from '@/lib/session';
import { AdminNavigation, type AdminNavItem } from './admin-navigation';

const items: (AdminNavItem & { permission: string })[] = [
  { href: '/admin', label: 'Overview', permission: 'platform.dashboard.view', icon: 'dashboard' },
  { href: '/admin/merchants', label: 'Merchants', permission: 'platform.merchants.view', icon: 'merchants' },
  { href: '/admin/subscriptions', label: 'Subscriptions', permission: 'platform.subscriptions.view', icon: 'subscriptions' },
  { href: '/admin/transactions', label: 'Transactions', permission: 'platform.transactions.view', icon: 'transactions' },
  { href: '/admin/payouts', label: 'Finance / Payouts', permission: 'platform.transactions.view', icon: 'payouts' },
  { href: '/admin/themes', label: 'Themes', permission: 'platform.themes.view', icon: 'themes' },
  { href: '/admin/apps', label: 'Apps', permission: 'platform.apps.view', icon: 'apps' },
  { href: '/admin/domains', label: 'Domains', permission: 'platform.domains.view', icon: 'domains' },
  { href: '/admin/support', label: 'Support', permission: 'platform.support.view', icon: 'support' },
  { href: '/admin/announcements', label: 'Announcements', permission: 'platform.announcements.manage', icon: 'announcements' },
  { href: '/admin/settings', label: 'Platform Settings', permission: 'platform.settings.manage', icon: 'settings' },
  { href: '/admin/security', label: 'Security & Logs', permission: 'platform.audit_logs.view', icon: 'security' },
];

export async function AdminShell({ children }: { children: ReactNode }) {
  const [{ user }, access, me] = await Promise.all([
    getIdentity(),
    api<{ authorized: boolean; role: string | null; permissions: string[] }>('/platform/me'),
    api<{ stores: { id: string; name: string; role: string }[] }>('/me'),
  ]);
  if (!access.ok || !access.data.authorized) redirect('/dashboard');
  const permissions = new Set(access.data.permissions);
  const [supportSummary, errorSummary, publicSettings] = await Promise.all([
    permissions.has('platform.support.view') ? api<{ new: number }>('/platform/support/summary') : null,
    permissions.has('platform.errors.view') ? api<{ count: number }>('/platform/error-logs/unread-count') : null,
    api<{ settings: { setting_key: string; value: unknown }[] }>('/platform/public-settings'),
  ]);
  const navItems = items.filter((item) => permissions.has(item.permission)).map((item) => item.icon === 'support'
    ? { ...item, badge: supportSummary?.ok ? supportSummary.data.new : 0 }
    : item.icon==='security' ? {...item,badge:errorSummary?.ok?errorSummary.data.count:0} : item);
  const initials = (user.name ?? user.email ?? '?').slice(0, 2).toUpperCase();
  const stores = me.ok ? me.data.stores : [];
  const appearance = readPlatformAppearance(publicSettings.ok ? publicSettings.data.settings?.find(item => item.setting_key === platformAppearanceKey)?.value : undefined);
  return <div {...platformSeasonAttributes(appearance)} className="snap-workspace snap-admin flex min-h-screen bg-gray-50">
    <aside className="hidden w-60 shrink-0 flex-col border-r border-gray-200 bg-white md:flex">
      <div className="flex h-14 items-center px-4"><Link href="/dashboard" aria-label="SnapShop" className="flex items-center gap-2"><SnapShopLogo markClassName="grid size-[34px] place-items-center rounded-[11px] bg-brand-500 text-brand-foreground [transform:rotate(-7deg)] [&_svg]:[transform:rotate(7deg)]" wordmarkClassName="font-extrabold tracking-[-1.5px]" dotClassName="text-brand-700" /></Link></div>
      <div className="px-3 py-2"><span className="rounded-full bg-brand-50 px-3 py-1.5 text-xs font-semibold text-brand-700">Admin View · {access.data.role}</span></div>
      <AdminNavigation items={navItems} />
      <div className="border-t border-gray-100 px-3 py-3"><Link href="/dashboard" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100"><ArrowLeft className="size-4" aria-hidden />Merchant View</Link></div>
    </aside>
    <div className="flex min-w-0 flex-1 flex-col">
      <header className="platform-season-surface sticky top-0 z-30 isolate flex h-16 items-center gap-3 border-b border-gray-200 bg-white px-3 md:relative md:z-auto md:px-5">
        {appearance.motion && <PlatformParticles effect={seasonPresets[appearance.preset].particles} count={10}/>}
        <div className="flex items-center gap-2 md:hidden"><AdminNavigation items={navItems} mobile/><SnapShopLogo markClassName="grid size-8 place-items-center rounded-lg bg-brand-500 text-brand-foreground" wordmarkClassName="font-extrabold tracking-tight" dotClassName="text-brand-700" /></div>
        <WorkspaceSearch admin pages={navItems.map(({ label, href }) => ({ label, href }))}/>
        <span className="ml-auto hidden items-center gap-2 text-xs font-semibold text-stone-600 lg:flex"><Shield size={15}/>Platform administration</span>
        <Dropdown className="relative lg:ml-0 ml-auto"><summary aria-label="Account menu" className="grid size-9 cursor-pointer list-none place-items-center rounded-full bg-brand-500 text-sm font-semibold text-brand-foreground">{initials}</summary>
          <div className="absolute right-0 z-20 mt-2 max-h-[75dvh] max-w-[calc(100vw-2rem)] overflow-y-auto w-64 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
            <p className="truncate px-2 py-1 text-sm font-medium">{user.name ?? 'Account'}</p><p className="truncate px-2 pb-2 text-xs text-gray-500">{user.email}</p>
            <p className="border-t border-gray-100 px-2 pt-2 text-xs font-medium uppercase text-gray-400">Your stores</p>
            {stores.map((store) => <form key={store.id} action={switchAdminStore}><input type="hidden" name="storeId" value={store.id}/><button className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm hover:bg-gray-100"><span className="flex items-center gap-2"><Store className="size-4"/>{store.name}</span><span className="text-xs text-gray-400">{store.role}</span></button></form>)}
            <Link href="/onboarding" className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-brand-700 hover:bg-gray-100">＋ Add store</Link>
            <p className="mt-1 border-t border-gray-100 px-2 pt-2 text-xs font-medium uppercase text-gray-400">View mode</p><Link href="/dashboard" className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-gray-100">Store View</Link><Link href="/admin" aria-current="page" className="flex items-center justify-between rounded-lg bg-brand-50 px-2 py-2 text-sm font-medium text-brand-700"><span className="flex items-center gap-2"><Shield className="size-4"/>Admin View</span><span aria-label="Selected">✓</span></Link>
            <Link href="/settings" className="block rounded-lg px-2 py-2 text-sm hover:bg-gray-100">Account settings</Link><form action={signOut}><button className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-gray-100"><LogOut className="size-4"/>Log out</button></form>
          </div>
        </Dropdown>
      </header>
      <main className="flex-1 p-4 md:p-8">{children}</main>
    </div>
  </div>;
}
