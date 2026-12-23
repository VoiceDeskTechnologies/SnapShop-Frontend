'use client';

import Link from 'next/link';
import { CreditCard, X } from 'lucide-react';

export function PlanRequiredDialog({ open }: { open: boolean }) {
  if (!open) return null;
  return <div className="fixed inset-0 z-[100] grid place-items-center bg-[#201713]/45 p-4 backdrop-blur-[3px]" role="presentation">
    <section role="dialog" aria-modal="true" aria-labelledby="plan-required-title" className="relative w-full max-w-md rounded-3xl border border-white/70 bg-white p-7 shadow-[0_30px_100px_rgba(35,22,16,.25)] sm:p-8">
      <Link href="/settings/payments" aria-label="Close" className="absolute right-4 top-4 grid size-9 place-items-center rounded-full text-gray-500 hover:bg-gray-100"><X className="size-4"/></Link>
      <span className="grid size-12 place-items-center rounded-2xl bg-[#fff0e8] text-[#a94a2e]"><CreditCard className="size-5"/></span>
      <p className="mt-6 text-xs font-bold uppercase tracking-[.17em] text-[#a94a2e]">A plan for this next step</p>
      <h2 id="plan-required-title" className="mt-2 text-2xl font-semibold tracking-tight text-gray-950">Choose a plan to add payment methods</h2>
      <p className="mt-3 text-sm leading-6 text-gray-600">You can build your store during the 14-day trial. Activating Stripe, PayPal, or manual checkout methods is available after you choose a plan.</p>
      <Link href="/billing-plan?required=payment-method" className="mt-6 flex items-center justify-center rounded-xl bg-[#FFA07A] px-5 py-3 text-sm font-semibold text-[#3b251d] hover:bg-[#f28d68]">Compare plans</Link>
      <Link href="/settings/payments" className="mt-3 flex items-center justify-center rounded-xl px-5 py-2.5 text-sm font-semibold text-gray-600 hover:bg-gray-50">Maybe later</Link>
    </section>
  </div>;
}
