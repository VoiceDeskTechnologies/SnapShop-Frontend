'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { UserRoundPlus, X } from 'lucide-react';
import { ActionForm } from '@/components/action-form';
import { Field } from '@/components/ui/ui';
import { createCustomer } from '@/app/actions';

export function AddCustomerDialog() {
  const [open, setOpen] = useState(false);
  const closeButton = useRef<HTMLButtonElement>(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    closeButton.current?.focus();
    const onKeyDown = (event: KeyboardEvent) => { if (event.key === 'Escape') close(); };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, close]);

  return <>
    <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-lg bg-[#FFA07A] px-3 py-2 text-sm font-semibold text-white hover:bg-[#f28d66] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#d96b45]"><UserRoundPlus size={16}/>Add customer</button>
    {open && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-gray-950/40 p-4 backdrop-blur-[2px]" onMouseDown={(event) => { if (event.target === event.currentTarget) close(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="add-customer-title" className="max-h-[min(90vh,720px)] w-full max-w-xl overflow-y-auto rounded-2xl border border-gray-200 bg-white p-5 shadow-2xl sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4"><div><div className="mb-3 grid size-10 place-items-center rounded-xl bg-[#fff0e9] text-[#E97649]"><UserRoundPlus size={19}/></div><h2 id="add-customer-title" className="text-xl font-semibold tracking-tight">Add customer</h2><p className="mt-1 text-sm text-gray-500">Create a customer profile for your store.</p></div><button ref={closeButton} type="button" onClick={close} aria-label="Close add customer dialog" className="grid size-9 place-items-center rounded-lg text-gray-500 hover:bg-gray-100 hover:text-gray-900"><X size={18}/></button></div>
        <ActionForm action={createCustomer} submitLabel="Save customer" onSuccess={close}>
          <div className="grid gap-4 sm:grid-cols-2"><div className="sm:col-span-2"><Field label="Email address" name="email" type="email" placeholder="customer@example.com" required/></div><Field label="First name" name="firstName" autoComplete="given-name"/><Field label="Last name" name="lastName" autoComplete="family-name"/><Field label="Phone" name="phone" type="tel" autoComplete="tel"/><label className="flex items-start gap-2 rounded-lg bg-gray-50 p-3 text-sm leading-5 text-gray-700 sm:col-span-2"><input type="checkbox" name="acceptsMarketing" className="mt-1 rounded border-gray-300"/><span><span className="font-medium">Email marketing consent</span><span className="block text-xs text-gray-500">Only subscribe them if they agreed to receive marketing emails.</span></span></label></div>
        </ActionForm>
      </section>
    </div>}
  </>;
}
