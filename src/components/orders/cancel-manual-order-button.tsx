'use client';

import { cancelManualOrder } from '@/app/actions';

export function CancelManualOrderButton({ orderId }: { orderId: string }) {
  return <form action={cancelManualOrder} onSubmit={(event) => { if (!window.confirm('Cancel this unpaid manual-payment order?')) event.preventDefault(); }}>
    <input type="hidden" name="orderId" value={orderId}/>
    <button className="rounded-lg border border-red-200 bg-white px-3.5 py-2 text-sm font-semibold text-red-700 hover:bg-red-50">Cancel order</button>
  </form>;
}
