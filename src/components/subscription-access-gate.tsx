'use client';

import type { ReactNode } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Clock3, LockKeyhole, Sparkles } from 'lucide-react';
import { SnapShopLogo } from '@/components/brand/snapshop-logo';

export interface SubscriptionAccess {
  canAccessWorkspace: boolean;
  hasPaidPlan: boolean;
  isTrial: boolean;
  trialStartedAt: string | null;
  trialEndsAt: string | null;
  planName: string | null;
  legacy: boolean;
}

export function SubscriptionAccessGate({ access, children }: { access: SubscriptionAccess | null; children: ReactNode }) {
  const pathname = usePathname();
  if (!access || access.canAccessWorkspace || pathname === '/billing-plan' || pathname.startsWith('/platform-checkout')) return children;
  return <main className="grid min-h-screen place-items-center bg-[#f8f6f3] p-5">
    <section className="w-full max-w-xl rounded-[28px] border border-[#eee7e1] bg-white p-7 shadow-[0_30px_100px_rgba(48,31,23,.10)] sm:p-10">
      <Link href="/" aria-label="SnapShop home" className="inline-flex"><SnapShopLogo markClassName="grid size-10 place-items-center rounded-xl bg-brand-500 text-brand-foreground" wordmarkClassName="font-extrabold tracking-tight text-gray-900" dotClassName="text-brand-700"/></Link>
      <span className="mt-9 grid size-12 place-items-center rounded-2xl bg-[#fff0e8] text-[#b85638]"><LockKeyhole className="size-5"/></span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.18em] text-[#a94a2e]">Your first 14 days</p>
      <h1 className="mt-2 text-3xl font-semibold tracking-tight text-gray-950">Your trial has wrapped up.</h1>
      <p className="mt-3 text-sm leading-6 text-gray-600">Your store setup is saved. Choose a SnapShop plan to continue building and managing your business.</p>
      {access.trialEndsAt && <p className="mt-5 inline-flex items-center gap-2 rounded-full bg-gray-50 px-3 py-2 text-xs font-medium text-gray-600"><Clock3 className="size-4"/>Trial ended {new Intl.DateTimeFormat(undefined,{dateStyle:'long'}).format(new Date(access.trialEndsAt))}</p>}
      <Link href="/billing-plan?trial=ended" className="mt-7 flex items-center justify-center gap-2 rounded-xl bg-[#FFA07A] px-5 py-3 text-sm font-semibold text-[#3b251d] shadow-sm transition hover:bg-[#f28d68]"><Sparkles className="size-4"/>Choose a plan</Link>
      <p className="mt-4 text-center text-xs text-gray-400">Pick up where you left off when your plan is active.</p>
    </section>
  </main>;
}
