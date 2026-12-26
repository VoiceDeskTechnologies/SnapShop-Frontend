'use client';

import { useEffect, useState } from 'react';
import { Building2, LoaderCircle, WalletCards } from 'lucide-react';
import { formatMoney } from '@/lib/format';
import type { ManualPaymentMethod } from '@/lib/manual-payment-banks';

interface CheckoutData { checkoutAttemptId?: string; address: object; shippingRateId: string | null; cart: { variantId?: string; productHandle?: string; quantity: number }[]; discountCode?: string; orderNote?: string; termsAccepted?: boolean }
interface CheckoutPreferences { termsAcceptance: boolean }
export interface ManualOrderResult { orderId: string; orderNumber: number; paymentMethod: ManualPaymentMethod }

export function ManualPaymentOption({ slug, data, checkout, currency, totalCents, onPlaced, onError }: { slug: string; data: CheckoutData; checkout: CheckoutPreferences; currency: string; totalCents: number | null; onPlaced: (result: ManualOrderResult) => void; onError: (message: string) => void }) {
  const [methods, setMethods] = useState<ManualPaymentMethod[]>([]);
  const [selectedId, setSelectedId] = useState('');
  const [loading, setLoading] = useState(true);
  const [placing, setPlacing] = useState(false);
  useEffect(() => {
    let live = true;
    void fetch(`/api/storefront/${encodeURIComponent(slug)}/manual-payment-methods`, { cache: 'no-store' }).then(async (response) => {
      if (!response.ok) return;
      const result = await response.json() as { methods?: ManualPaymentMethod[] };
      if (live) setMethods(Array.isArray(result.methods) ? result.methods : []);
    }).finally(() => { if (live) setLoading(false); });
    return () => { live = false; };
  }, [slug]);

  async function placeOrder() {
    if (!selectedId || totalCents === null) return;
    if (checkout.termsAcceptance && !data.termsAccepted) { onError('Accept the store policies before placing your order.'); return; }
    setPlacing(true); onError('');
    try {
      const response = await fetch(`/api/storefront/${encodeURIComponent(slug)}/manual-orders`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ items: data.cart, address: data.address, shippingRateId: data.shippingRateId, discountCode: data.discountCode ?? '', orderNote: data.orderNote ?? '', termsAccepted: data.termsAccepted ?? false, manualMethodId: selectedId, checkoutAttemptId: data.checkoutAttemptId }) });
      const result = await response.json().catch(() => ({}));
      if (!response.ok || !result.ok || !result.orderId || !result.paymentMethod) throw new Error(result.error === 'manual_payment_unavailable' ? 'This payment option is no longer available. Refresh and choose another method.' : 'Your order could not be created. Please try again.');
      onPlaced({ orderId: result.orderId, orderNumber: result.orderNumber, paymentMethod: result.paymentMethod });
    } catch (error) { onError(error instanceof Error ? error.message : 'Your order could not be created.'); }
    finally { setPlacing(false); }
  }

  if (loading || !methods.length) return null;
  const selected = methods.find((method) => method.id === selectedId);
  return <div className="mt-3 overflow-hidden rounded-xl border border-[#dedad6] bg-white"><div className="flex items-center gap-2.5 px-4 py-3"><span className="grid size-8 place-items-center rounded-lg bg-[#edf4fb] text-[#335b83]"><WalletCards className="size-4"/></span><div><p className="text-sm font-semibold">Bank transfer and other methods</p><p className="text-xs text-gray-500">Follow the store?s payment instructions</p></div></div>
    <div className="space-y-2 border-t border-gray-100 p-3">{methods.map((method) => <label key={method.id} className={`flex cursor-pointer items-center gap-3 rounded-lg border p-3 transition ${selectedId === method.id ? 'border-[#e58a6c] bg-[#fff8f5]' : 'border-gray-200 hover:border-gray-300'}`}><input type="radio" name="manual-payment-method" value={method.id} checked={selectedId === method.id} onChange={() => { setSelectedId(method.id); onError(''); }} className="size-4 accent-[#df7257]"/><span className="grid size-10 place-items-center overflow-hidden rounded-lg border border-gray-100 bg-white p-1" style={method.bankCode === 'ncb' ? { backgroundColor: '#063b78' } : undefined}>{method.kind === 'bank_transfer' ? <img src={`/bank-logos/${method.bankCode === 'first-global' ? 'first-global.svg' : method.bankCode === 'scotiabank' ? 'scotiabank.svg' : method.bankCode === 'ncb' ? 'ncb.svg' : method.bankCode === 'jmmb' ? 'jmmb.png' : method.bankCode === 'jn-bank' ? 'jn-bank.jpg' : 'caribbean-bank.svg'}`} alt="" className="max-h-full max-w-full object-contain"/> : <Building2 className="size-5 text-[#a84a32]"/>}</span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-gray-800">{method.name}</span><span className="block text-xs text-gray-500">{method.kind === 'bank_transfer' ? `Bank transfer ? ${method.currency}` : 'Custom payment'}</span></span></label>)}
      {selected && <div className="rounded-lg border border-[#f1d5ca] bg-[#fff9f6] p-4"><h3 className="text-sm font-semibold">{selected.kind === 'bank_transfer' ? 'Transfer to this account' : 'Payment instructions'}</h3><dl className="mt-3 grid gap-x-5 gap-y-2 text-sm sm:grid-cols-2">{selected.accountName && <Detail label="Account holder" value={selected.accountName}/ >}{selected.accountNumber && <Detail label="Account number" value={selected.accountNumber}/ >}{selected.branch && <Detail label="Branch" value={selected.branch}/ >}{selected.accountType && <Detail label="Account type" value={selected.accountType}/ >}{selected.routingCode && <Detail label="Routing / branch code" value={selected.routingCode}/ >}<Detail label="Currency" value={selected.currency ?? currency}/></dl>{selected.instructions && <p className="mt-3 whitespace-pre-wrap border-t border-[#f0ded6] pt-3 text-sm leading-6 text-gray-700">{selected.instructions}</p>}<p className="mt-3 text-xs leading-5 text-gray-500">Place your order to receive an order number. Use that number as the transfer reference so the store can match your payment.</p><button type="button" onClick={() => void placeOrder()} disabled={placing || totalCents === null} className="mt-4 flex min-h-11 w-full items-center justify-between rounded-lg bg-[#df7257] px-4 text-sm font-semibold text-white hover:bg-[#ca654d] disabled:opacity-60">{placing ? <><span>Placing order?</span><LoaderCircle className="size-4 animate-spin"/></> : <><span>Place order ? payment due after checkout</span><span>{totalCents === null ? '' : formatMoney(totalCents, currency)}</span></>}</button></div>}
    </div>
  </div>;
}

function Detail({ label, value }: { label: string; value: string }) { return <div><dt className="text-xs text-gray-500">{label}</dt><dd className="mt-0.5 break-words font-medium text-gray-800">{value}</dd></div>; }
