'use client';

import { useFormStatus } from 'react-dom';
import { confirmManualPayment } from '@/app/actions';
import { formatMoney } from '@/lib/format';

function Submit() {
  const { pending } = useFormStatus();
  return <button disabled={pending} className="min-h-11 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-semibold hover:bg-emerald-50 disabled:opacity-60">
    {pending ? 'Saving…' : 'Mark paid'}
  </button>;
}

export function MarkPaidButton({ order }: { order: { id: string; order_number: number; currency: string; total_cents: number } }) {
  const amount = formatMoney(order.total_cents, order.currency.trim());
  return <form action={confirmManualPayment} onSubmit={event => {
    if (!window.confirm(`Confirm you received ${amount} for order #${order.order_number}. This will deduct physical items from stock.`)) event.preventDefault();
  }}>
    <input type="hidden" name="orderId" value={order.id}/>
    <Submit/>
  </form>;
}
