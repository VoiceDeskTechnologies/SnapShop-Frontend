'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle, RotateCcw } from 'lucide-react';
import { formatMoney } from '@/lib/format';

export function RefundOrderForm({ orderId, totalCents, currency }: { orderId: string; totalCents: number; currency: string }) {
  const router = useRouter();
  const maximum = (totalCents / 100).toFixed(2);
  const [amount, setAmount] = useState(maximum);
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amountCents = Math.round(Number(amount) * 100);
    if (busy || message || !window.confirm(`Refund ${formatMoney(amountCents, currency)} through the original payment provider?`)) return;
    setBusy(true);
    setError('');
    try {
      const response = await fetch(`/api/orders/${encodeURIComponent(orderId)}/refund`, {
        method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ amountCents, reason }),
      });
      const result = await response.json();
      if (result.error === 'refund_pending' || result.status === 'pending') {
        setMessage('Refund pending. Wait for confirmation from the payment provider.');
      } else if (!response.ok) {
        setError(result.error === 'refund_amount_exceeds_remaining'
          ? 'That amount exceeds the remaining refundable balance.'
          : 'Refund could not be confirmed. Check the provider before retrying.');
      } else {
        setMessage('Provider confirmed the refund.');
      }
      router.refresh();
    } catch {
      setError('No confirmation received. Check the provider before retrying.');
    } finally {
      setBusy(false);
    }
  }

  return <form onSubmit={submit} className="min-w-0 rounded-xl border border-gray-200 bg-white p-4">
    <h3 className="font-semibold">Issue a refund</h3>
    <p className="mt-1 text-sm text-gray-600">Available to refund {formatMoney(totalCents, currency)}</p>
    <fieldset disabled={busy || Boolean(message)} className="mt-4 grid min-w-0 grid-cols-1 gap-3">
      <label className="text-xs font-medium">Amount ({currency})
        <input required type="number" inputMode="decimal" min="0.01" max={maximum} step="0.01" value={amount}
          onChange={event => setAmount(event.target.value)} className="mt-1 block min-h-11 w-full rounded-lg border border-gray-300 px-3 text-base"/>
      </label>
      <label className="text-xs font-medium">Reason (optional)
        <input maxLength={500} value={reason} onChange={event => setReason(event.target.value)}
          className="mt-1 block min-h-11 w-full rounded-lg border border-gray-300 px-3 text-base"/>
      </label>
      <button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-sm font-semibold disabled:opacity-60">
        {busy ? <LoaderCircle className="size-4 animate-spin"/> : <RotateCcw className="size-4"/>}
        Refund through provider
      </button>
    </fieldset>
    {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}
    {message && <p role="status" className="mt-3 text-sm">{message}</p>}
  </form>;
}
