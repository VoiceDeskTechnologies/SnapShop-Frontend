import { platformAppearanceKey, readPlatformAppearance, seasonPresets } from '@/lib/platform-presentation';
import { platformSeasonAttributes } from '@/lib/platform-season';
import { PlatformParticles } from '@/components/platform-particles';
import { Suspense, type ReactNode } from 'react';
import { SupportLiveProvider } from '@/components/support/support-live';
import { Sidebar } from '@/components/shell/sidebar';
import { Topbar } from '@/components/shell/topbar';
import { api } from '@/lib/api';
import { getWorkspaceContext } from '@/lib/session';
import { PlatformAnnouncements } from '@/components/platform-announcements';
import { SubscriptionAccessGate, type SubscriptionAccess } from '@/components/subscription-access-gate';
import Link from 'next/link';
import { Clock3 } from 'lucide-react';
import { GlobalBackButton } from '@/components/shell/global-back-button';

export default async function AppLayout({ children }: { children: ReactNode }) {
  const ctx = await getWorkspaceContext();
  const base = `/stores/${encodeURIComponent(ctx.store.id)}`;
  const [summary, subscriptionAccess, publicSettings] = await Promise.all([
    api<{ openOrders: number; storefrontPublished: boolean; snapPaymentsEnabled: boolean }>(base + '/workspace-summary'),
    api<SubscriptionAccess>(base + '/billing/access'),
    api<{ settings: { setting_key: string; value: unknown }[] }>('/platform/public-settings'),
  ]);
  const { openOrders, storefrontPublished, snapPaymentsEnabled } = summary.ok ? summary.data
    : { openOrders: 0, storefrontPublished: false, snapPaymentsEnabled: false };
  const appearance = readPlatformAppearance(publicSettings.ok ? publicSettings.data.settings?.find(item => item.setting_key === platformAppearanceKey)?.value : undefined);
  return <SubscriptionAccessGate access={subscriptionAccess.ok ? subscriptionAccess.data : null}>
    <SupportLiveProvider key={ctx.store.id} scope={ctx.store.id}><div {...platformSeasonAttributes(appearance)} className="snap-workspace snap-merchant flex min-h-screen">
      <div className="contents settings-hide-shell"><Sidebar openOrders={openOrders} storefrontPublished={storefrontPublished} storeSlug={ctx.store.slug} snapPaymentsEnabled={snapPaymentsEnabled} /></div>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="contents settings-hide-shell"><Topbar ctx={ctx} openOrders={openOrders} storefrontPublished={storefrontPublished} snapPaymentsEnabled={snapPaymentsEnabled} /></div>
        <main className="merchant-workspace-content flex-1 p-4 md:p-8"><div className="contents settings-hide-shell"><Suspense fallback={null}><PlatformAnnouncements storeId={ctx.store.id}/></Suspense>{subscriptionAccess.ok && subscriptionAccess.data.isTrial && subscriptionAccess.data.canAccessWorkspace && subscriptionAccess.data.trialEndsAt && <TrialBanner trialEndsAt={subscriptionAccess.data.trialEndsAt}/>}<GlobalBackButton /></div>{children}</main>
      </div>
    </div></SupportLiveProvider>
  </SubscriptionAccessGate>;
}

function TrialBanner({ trialEndsAt }: { trialEndsAt: string }) {
  const end = new Date(trialEndsAt);
  const days = Math.max(1, Math.ceil((end.getTime() - Date.now()) / 86400000)); // eslint-disable-line react-hooks/purity -- Server-render the trial countdown against the request-time clock.
  return <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#f1d0bd] bg-[#fff8f3] px-4 py-3"><div className="flex items-center gap-2.5"><span className="grid size-8 place-items-center rounded-lg bg-white text-[#a94a2e]"><Clock3 className="size-4"/></span><p className="text-sm text-[#654637]"><strong>{days} {days===1?'day':'days'} left</strong> in your free trial <span className="text-[#8b6d5c]">· Ends {new Intl.DateTimeFormat(undefined,{dateStyle:'medium'}).format(end)}</span></p></div><Link href="/billing-plan" className="text-sm font-semibold text-[#a94a2e] hover:underline">Explore plans</Link></div>;
}

