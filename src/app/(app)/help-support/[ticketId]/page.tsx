import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Headphones } from 'lucide-react';
import { SupportConversation } from '@/components/support/support-conversation';
import { SupportUnreadBadge } from '@/components/support/support-live';
import { Badge, ErrorState } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';
import type { ComponentProps } from 'react';

type Ticket = {
  ticket: { id: string; subject: string; priority: string; status: string; ticket_number: number };
  messages: ComponentProps<typeof SupportConversation>['messages'];
};

export default async function MerchantTicketPage({ params }: { params: Promise<{ ticketId: string }> }) {
  const { ticketId } = await params;
  const { store } = await getContext();
  const result = await api<Ticket>(`/stores/${store.id}/support/tickets/${ticketId}`);
  if (!result.ok) {
    if (result.status === 404) notFound();
    return <ErrorState message="Support request could not be loaded." />;
  }
  const { ticket, messages } = result.data;
  return <div className="mx-auto max-w-4xl">
    <Link href="/help-support" className="mb-3 inline-flex min-h-10 items-center gap-2 text-sm font-medium text-stone-700 hover:text-brand-700">
      <ArrowLeft size={16}/>Your requests <SupportUnreadBadge />
    </Link>
    <section className="overflow-hidden rounded-2xl border border-stone-200 bg-white shadow-sm">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 px-4 py-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-[#ebe2ed] text-[#65506b]"><Headphones size={19} aria-hidden="true"/></span>
          <div className="min-w-0">
            <p className="text-xs text-stone-600">KwikPages Support{ticket.ticket_number ? ' / Request #' + ticket.ticket_number : ''}</p>
            <h1 className="mt-0.5 break-words text-lg font-semibold text-stone-900">{ticket.subject}</h1>
          </div>
        </div>
        <Badge value={ticket.status}/>
      </header>
      <SupportConversation key={ticketId} ticketId={ticketId} storeId={store.id} messages={messages} />
    </section>
  </div>;
}
