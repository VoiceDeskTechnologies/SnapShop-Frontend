'use client';

import { useActionState, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, X, Trash2, ShoppingBag } from 'lucide-react';
import { createManualOrder, type FormState } from '@/app/actions';
import { formatMoney } from '@/lib/format';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

type CatalogVariant = { variant_id: string; product_title: string; variant_title: string; sku: string | null; price_cents: number; currency: string };
type Line = { variantId: string; quantity: number };

const initialState: FormState = {};
const input = 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#FFA07A] focus:ring-2 focus:ring-[#FFA07A]/20';
const manualOrderSchema = z.object({
  email: z.string().trim().email().or(z.literal('')),
  firstName: z.string().trim().max(100),
  lastName: z.string().trim().max(100),
  phone: z.string().trim().max(40),
  paymentStatus: z.enum(['pending', 'paid']),
});

export function AddOrderDialog({ products }: { products: CatalogVariant[] }) {
  const [open, setOpen] = useState(false);
  const [lines, setLines] = useState<Line[]>([{ variantId: products[0]?.variant_id ?? '', quantity: 1 }]);
  const [state, action, pending] = useActionState(createManualOrder, initialState);
  const { register, trigger, formState: { errors } } = useForm<z.input<typeof manualOrderSchema>>({
    resolver: zodResolver(manualOrderSchema),
    defaultValues: { email: '', firstName: '', lastName: '', phone: '', paymentStatus: 'pending' },
    mode: 'onBlur',
  });
  const router = useRouter();
  const total = useMemo(() => lines.reduce((sum, line) => sum + (products.find((product) => product.variant_id === line.variantId)?.price_cents ?? 0) * line.quantity, 0), [lines, products]);

  useEffect(() => {
    if (state.orderNumber) {
      setOpen(false); // eslint-disable-line react-hooks/set-state-in-effect -- Close only after the server confirms creation.
      router.refresh();
    }
  }, [state.orderNumber, router]); // eslint-disable-line react-hooks/set-state-in-effect -- Close the dialog after the server action confirms the order was created.

  const updateLine = (index: number, change: Partial<Line>) => setLines((current) => current.map((line, i) => i === index ? { ...line, ...change } : line));

  return <>
    <button type="button" onClick={() => { setLines([{ variantId: products[0]?.variant_id ?? '', quantity: 1 }]); setOpen(true); }} className="inline-flex items-center gap-2 rounded-lg bg-[#FFA07A] px-4 py-2.5 text-sm font-semibold text-[#402217] shadow-sm hover:bg-[#ff9064] focus:outline-none focus:ring-2 focus:ring-[#FFA07A]/40">
      <Plus size={16}/> Add order
    </button>
    {open && <div className="fixed inset-0 z-50 flex items-end justify-center bg-gray-950/40 p-0 backdrop-blur-[2px] sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="add-order-title" className="flex max-h-[94vh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl">
        <header className="flex items-start justify-between border-b border-gray-200 px-5 py-4 sm:px-7">
          <div><div className="mb-1 flex items-center gap-2 text-xs font-medium text-gray-500"><ShoppingBag size={14}/> Orders <span>/</span> New order</div><h2 id="add-order-title" className="text-xl font-semibold tracking-tight">Create order</h2><p className="mt-1 text-sm text-gray-500">Record an order placed outside your online store.</p></div>
          <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"><X size={19}/></button>
        </header>
        <form action={action} onSubmit={async (event) => { if (!await trigger()) event.preventDefault(); }} className="min-h-0 overflow-y-auto">
          <div className="grid gap-4 p-5 sm:gap-5 sm:p-7">
            {state.error && <p role="alert" className="rounded-lg border border-red-200 bg-red-50 px-3 py-2.5 text-sm text-red-700">{state.error}</p>}
            <div className="rounded-xl border border-gray-200 p-4 sm:p-5">
              <div className="mb-4 flex items-center justify-between"><div><h3 className="text-sm font-semibold">Products</h3><p className="mt-0.5 text-xs text-gray-500">Prices and product details come from your catalog.</p></div><button type="button" disabled={!products.length} onClick={() => setLines((current) => [...current, { variantId: products[0]?.variant_id ?? '', quantity: 1 }])} className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-xs font-medium hover:bg-gray-50 disabled:opacity-50"><Plus size={14}/> Add product</button></div>
              {!products.length ? <p className="rounded-lg bg-gray-50 p-4 text-sm text-gray-600">Add and publish an active product before creating an order.</p> : <>
                <input type="hidden" name="items" value={JSON.stringify(lines.filter((line) => line.variantId))}/>
                <div className="space-y-3">{lines.map((line, index) => {
                  const product = products.find((item) => item.variant_id === line.variantId);
                  return <div key={index} className="grid gap-2 rounded-lg bg-gray-50 p-3 sm:grid-cols-[minmax(0,1fr)_100px_100px_36px] sm:items-center sm:bg-transparent sm:p-0">
                    <label className="min-w-0"><span className="mb-1 block text-[11px] font-medium text-gray-500 sm:sr-only">Product</span><select required value={line.variantId} onChange={(event) => updateLine(index, { variantId: event.target.value })} className={input}>{products.map((item) => <option key={item.variant_id} value={item.variant_id}>{item.product_title}{item.variant_title && item.variant_title !== 'Default Title' ? ` · ${item.variant_title}` : ''}{item.sku ? ` · ${item.sku}` : ''}</option>)}</select></label>
                    <label><span className="mb-1 block text-[11px] font-medium text-gray-500 sm:sr-only">Quantity</span><input aria-label="Quantity" type="number" min={1} max={999} required value={line.quantity} onChange={(event) => updateLine(index, { quantity: Math.max(1, Number(event.target.value) || 1) })} className={input}/></label>
                    <div className="text-sm font-medium text-gray-800 sm:text-right">{product ? formatMoney(product.price_cents * line.quantity, product.currency) : '—'}</div>
                    <button type="button" aria-label="Remove product" disabled={lines.length === 1} onClick={() => setLines((current) => current.filter((_, i) => i !== index))} className="inline-flex rounded-lg p-2 text-gray-400 hover:bg-red-50 hover:text-red-600 disabled:opacity-30"><Trash2 size={16}/></button>
                  </div>;
                })}</div>
              </>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-gray-200 p-4 sm:p-5"><h3 className="mb-3 text-sm font-semibold">Customer</h3><div className="space-y-3"><label className="block text-xs font-medium text-gray-600">Email<input {...register('email')} type="email" placeholder="customer@example.com" aria-invalid={Boolean(errors.email)} className={`${input} mt-1`}/>{errors.email && <span role="alert" className="mt-1 block text-xs text-red-600">Enter a valid email address.</span>}</label><div className="grid grid-cols-2 gap-2"><label className="block text-xs font-medium text-gray-600">First name<input {...register('firstName')} maxLength={100} className={`${input} mt-1`}/></label><label className="block text-xs font-medium text-gray-600">Last name<input {...register('lastName')} maxLength={100} className={`${input} mt-1`}/></label></div><label className="block text-xs font-medium text-gray-600">Phone<input {...register('phone')} type="tel" maxLength={40} className={`${input} mt-1`}/></label></div></div>
              <div className="rounded-xl border border-gray-200 p-4 sm:p-5"><h3 className="mb-3 text-sm font-semibold">Payment</h3><label className="block text-xs font-medium text-gray-600">Payment status<select {...register('paymentStatus')} className={`${input} mt-1`}><option value="pending">Payment pending</option><option value="paid">Paid outside SnapShop</option></select></label><div className="mt-5 flex items-center justify-between border-t border-gray-100 pt-4 text-sm"><span className="font-medium text-gray-700">Total</span><strong className="text-lg text-gray-950">{formatMoney(total, products[0]?.currency ?? 'USD')}</strong></div><p className="mt-2 text-xs leading-5 text-gray-500">This creates an order record. It does not charge the customer or send a payment link.</p></div>
            </div>
          </div>
          <footer className="flex flex-col-reverse gap-2 border-t border-gray-200 bg-gray-50 px-5 py-4 sm:flex-row sm:justify-end sm:px-7"><button type="button" onClick={() => setOpen(false)} className="rounded-lg border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-100">Cancel</button><button type="submit" disabled={pending || products.length === 0} className="rounded-lg bg-[#FFA07A] px-4 py-2.5 text-sm font-semibold text-[#402217] hover:bg-[#ff9064] disabled:opacity-50">{pending ? 'Creating order…' : 'Create order'}</button></footer>
        </form>
      </section>
    </div>}
  </>;
}
