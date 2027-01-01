import { NAV, SETTINGS_NAV, SETTINGS_PAGES } from './nav';
import { WorkspaceSearch } from './workspace-search';
import { Check, ChevronDown, LifeBuoy, LogOut, Plus, Settings2, Shield } from 'lucide-react';
import { NavigationLink as Link } from '@/components/ui/navigation-link';
import { Dropdown } from '@/components/ui/dropdown';
import { signOut, switchStore } from '@/app/actions';
import type { AppContext } from '@/lib/session';
import { SupportUnreadBadge } from '@/components/support/support-live';
import { MobileNav } from './sidebar';

export function Topbar({ ctx, openOrders, storefrontPublished, snapPaymentsEnabled }: { ctx: AppContext; openOrders: number; storefrontPublished: boolean; snapPaymentsEnabled: boolean }) {
  const initials = (ctx.user.name ?? ctx.user.email ?? '?').slice(0, 2).toUpperCase();
  return (
    <header className="flex h-14 items-center gap-2 border-b border-gray-200 bg-white px-3 md:gap-3 md:px-4">
      <MobileNav openOrders={openOrders} storefrontPublished={storefrontPublished} storeSlug={ctx.store.slug} snapPaymentsEnabled={snapPaymentsEnabled} />
      <WorkspaceSearch pages={[
        ...[...NAV, SETTINGS_NAV].filter(item => item.implemented && (item.slug !== 'payouts' || snapPaymentsEnabled))
          .map(({ href, label }) => ({ href, label })),
        ...SETTINGS_PAGES.filter(item => item.href !== '/settings').map(({ href, label }) => ({ href, label: 'Settings / ' + label })),
        { href: '/orders/payment-review', label: 'Payment review' },
        { href: '/online-store/editor', label: 'Website editor' },
        { href: '/collections', label: 'Collections' },
      ]}/>

      <Link href="/help-support" className="relative grid size-8 shrink-0 place-items-center rounded-lg text-stone-600 hover:bg-stone-100 md:hidden">
        <LifeBuoy size={17} aria-hidden="true"/><span className="sr-only">Help &amp; Support</span><span className="absolute -right-1 -top-1"><SupportUnreadBadge /></span>
      </Link>
      <Dropdown className="relative ml-auto">
        <summary aria-label={`Store menu for ${ctx.store.name}`} className="flex cursor-pointer list-none items-center gap-2 rounded-lg border border-gray-200 px-3 py-1.5 text-sm font-medium hover:bg-gray-50">
          <span className="max-w-16 truncate sm:max-w-32">{ctx.store.name}</span>
          <ChevronDown className="size-4" aria-hidden />
        </summary>
        <div className="absolute right-0 z-30 mt-2 max-h-[75dvh] overflow-y-auto overscroll-contain max-w-[calc(100vw-5rem)] w-64 rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
          <p className="px-2 py-1 text-xs font-medium uppercase text-gray-400">Your stores</p>
          {ctx.stores.map((s) => (
            <form key={s.id} action={switchStore}>
              <input type="hidden" name="storeId" value={s.id} />
              <button
                type="submit"
                aria-current={s.id === ctx.store.id}
                className="flex w-full items-center justify-between rounded-lg px-2 py-2 text-left text-sm hover:bg-gray-100 aria-[current=true]:bg-brand-50"
              >
                <span className="truncate">{s.name}</span>
                <span className="text-xs text-gray-400">{s.role}</span>
              </button>
            </form>
          ))}
          <Link href="/onboarding" className="mt-1 flex items-center gap-2 rounded-lg px-2 py-2 text-sm text-brand-600 hover:bg-gray-100">
            <Plus className="size-4" aria-hidden /> Add store
          </Link>
        </div>
      </Dropdown>

      <Dropdown className="relative">
        <summary className="grid size-9 cursor-pointer list-none place-items-center rounded-full bg-brand-500 text-sm font-semibold text-brand-foreground" aria-label="Account menu">
          {initials}
        </summary>
        <div className="absolute right-0 z-30 mt-2 max-h-[75dvh] overflow-y-auto overscroll-contain w-60 max-w-[calc(100vw-2rem)] rounded-xl border border-gray-200 bg-white p-2 shadow-lg">
          <p className="truncate px-2 py-1 text-sm font-medium">{ctx.user.name ?? 'Account'}</p>
          <p className="truncate px-2 pb-2 text-xs text-gray-500">{ctx.user.email}</p>
          <Link href="/settings" className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-gray-100"><Settings2 className="size-4" aria-hidden /> Account settings</Link>
          {ctx.platformAdmin && <>
            <p className="mt-1 border-t border-gray-100 px-2 pt-2 text-xs font-medium uppercase text-gray-400">View mode</p>
            <Link href="/dashboard" aria-current="page" className="flex items-center justify-between rounded-lg bg-brand-50 px-2 py-2 text-sm font-medium text-brand-700"><span>Merchant View</span><Check className="size-4" aria-hidden /></Link>
            <Link href="/admin" className="flex items-center justify-between rounded-lg px-2 py-2 text-sm hover:bg-gray-100"><span className="flex items-center gap-2"><Shield className="size-4" aria-hidden /> Admin View</span></Link>
          </>}
          <form action={signOut}>
            <button type="submit" className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-sm hover:bg-gray-100">
              <LogOut className="size-4" aria-hidden /> Log out
            </button>
          </form>
        </div>
      </Dropdown>
    </header>
  );
}
