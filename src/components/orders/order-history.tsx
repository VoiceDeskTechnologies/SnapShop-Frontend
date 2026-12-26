import { Box, CheckCircle2, CircleOff, Mail, ShoppingBag } from 'lucide-react';
import { formatDateTime } from '@/lib/format';

interface Shipment {
  created_at: string;
  tracking_number: string | null;
  tracking_company: string | null;
  notification_sent_at: string | null;
  items: { quantity: number }[];
}

export function OrderHistory({ order, shipments }: {
  order: { placed_at: string; paid_at: string | null; cancelled_at?: string | null; payment_method: string | null };
  shipments: Shipment[];
}) {
  const events = [{ at: order.placed_at, title: 'Order placed', detail: '', icon: ShoppingBag }];
  if (order.paid_at) events.push({ at: order.paid_at, title: 'Payment received', detail: order.payment_method ?? '', icon: CheckCircle2 });
  for (const shipment of shipments) {
    const units = shipment.items.reduce((total, item) => total + item.quantity, 0);
    events.push({
      at: shipment.created_at, title: `Shipment created · ${units} ${units === 1 ? 'item' : 'items'}`,
      detail: [shipment.tracking_company, shipment.tracking_number].filter(Boolean).join(' · '), icon: Box,
    });
    if (shipment.notification_sent_at) events.push({
      at: shipment.notification_sent_at, title: 'Shipment email sent', detail: shipment.tracking_number ?? '', icon: Mail,
    });
  }
  if (order.cancelled_at) events.push({ at: order.cancelled_at, title: 'Order cancelled', detail: '', icon: CircleOff });
  events.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  return <section aria-label="Order history" className="min-w-0 rounded-xl border border-gray-200 bg-white p-4 sm:p-5">
    <h2 className="font-semibold">Order history</h2>
    <ol className="mt-4">
      {events.map(({ at, title, detail, icon: Icon }, index) => <li key={index}
        className="relative flex min-w-0 gap-3 pb-5 last:pb-0 before:absolute before:top-7 before:bottom-0 before:left-3.5 before:border-l before:border-gray-200 last:before:hidden">
        <span className="grid size-7 shrink-0 place-items-center rounded-full bg-orange-50 text-orange-900"><Icon size={15} aria-hidden/></span>
        <div className="min-w-0 text-sm [overflow-wrap:anywhere]">
          <p className="font-medium">{title}</p>
          {detail && <p className="mt-0.5 text-gray-600">{detail}</p>}
          <time className="mt-1 block text-xs text-gray-500" dateTime={at}>{formatDateTime(at)}</time>
        </div>
      </li>)}
    </ol>
  </section>;
}
