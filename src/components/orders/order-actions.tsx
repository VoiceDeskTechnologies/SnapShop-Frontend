'use client';

import Link from 'next/link';
import { useId, useRef } from 'react';
import { ArrowUpRight, CreditCard, Ellipsis, Package, X } from 'lucide-react';
import { deleteOrders } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { CancelManualOrderButton } from './cancel-manual-order-button';
import { MarkPaidButton } from './mark-paid-button';
import type { OrdersTableRow } from './orders-table';

const actionLink = 'flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-medium text-gray-800 hover:bg-gray-100';

export function OrderActions({ order, canManage, canDelete }: { order: OrdersTableRow; canManage: boolean; canDelete: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const detail = '/orders/' + encodeURIComponent(order.id);
  const canUpdatePayment = canManage && order.status === 'open' && order.payment_status === 'pending' && Boolean(order.payment_method);
  const paid = ['paid', 'partially_refunded'].includes(order.payment_status);
  const canFulfill = canManage && order.status === 'open' && paid && ['unfulfilled', 'partial'].includes(order.fulfilment_status);
  const canReviewRefund = paid && ['stripe', 'paypal'].includes(order.payment_method ?? '');

  return <>
    <button type="button" aria-label={`Actions for order #${order.order_number}`} aria-haspopup="dialog"
      onClick={() => dialog.current?.showModal()}
      className="inline-grid size-11 shrink-0 place-items-center rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-100">
      <Ellipsis size={19}/>
    </button>
    <dialog ref={dialog} aria-labelledby={titleId}
      onClick={event => { if (event.currentTarget === event.target) event.currentTarget.close(); }}
      className="fixed inset-x-0 bottom-0 top-auto m-0 max-h-[85dvh] w-full max-w-none overflow-y-auto rounded-t-2xl border border-gray-200 bg-white p-0 text-gray-900 shadow-xl backdrop:bg-gray-950/40 sm:inset-0 sm:m-auto sm:w-[min(25rem,calc(100%-2rem))] sm:rounded-2xl">
      <div className="p-4">
        <div className="mb-2 flex items-center justify-between border-b border-gray-100 pb-2">
          <h2 id={titleId} className="font-semibold">Order #{order.order_number} actions</h2>
          <button type="button" autoFocus aria-label="Close actions" onClick={() => dialog.current?.close()} className="grid size-11 place-items-center rounded-lg hover:bg-gray-100"><X size={18}/></button>
        </div>
        <Link href={detail} onClick={() => dialog.current?.close()} className={actionLink}><ArrowUpRight size={16}/>View order</Link>
        {canFulfill && <Link href={detail + '#order-fulfillment'} onClick={() => dialog.current?.close()} className={actionLink}><Package size={16}/>Create shipment</Link>}
        {canReviewRefund && <Link href={detail + '#order-payment'} onClick={() => dialog.current?.close()} className={actionLink}><CreditCard size={16}/>Payment and refunds</Link>}
        {canUpdatePayment && <div className="flex flex-wrap gap-2 border-t border-gray-100 pt-3">
          <MarkPaidButton order={order}/>
          <CancelManualOrderButton orderId={order.id}/>
        </div>}
        {canDelete && <div className="mt-2 border-t border-gray-100 pt-3">
          <ActionForm action={deleteOrders} submitLabel="Delete order" submitVariant="danger"
            confirmMessage={`Delete order #${order.order_number} from the Orders list? Payments and shipments are kept.`}>
            <input type="hidden" name="orderId" value={order.id}/>
          </ActionForm>
        </div>}
      </div>
    </dialog>
  </>;
}
