import type { ReactNode } from 'react';
import Link from 'next/link';
import { SnapShopLogo } from '@/components/brand/snapshop-logo';

export function RecoveryPage({ title, children }: { title: string; children: ReactNode }) {
  return <main className="flex min-h-screen items-center justify-center bg-[#f7f6f4] p-4">
    <div className="w-full max-w-md rounded-2xl border border-gray-200 bg-white p-7 shadow-sm sm:p-9">
      <Link href="/" aria-label="SnapShop home" className="mb-7 inline-flex gap-2 text-xl"><SnapShopLogo markClassName="grid size-9 place-items-center rounded-xl bg-brand-500 text-brand-foreground" wordmarkClassName="font-extrabold tracking-tight" dotClassName="text-brand-700"/></Link>
      <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
      {children}
      <Link href="/login" className="mt-6 inline-block text-sm font-semibold text-[#a94a2e] hover:underline">Back to log in</Link>
    </div>
  </main>;
}
