'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, Headphones, LockKeyhole, UserRound } from 'lucide-react';
import { SupportAttachmentLink, SupportMessageComposer } from './support-message-composer';
import { useSupportRead } from './support-live';

interface SupportMessage {
  id: string;
  author_email: string | null;
  body: string;
  created_at: string;
  visibility: string;
  direction: string;
  channel: string;
  delivery_status?: string;
  attachments: { id: string; file_name: string; size_bytes: string | number }[];
}

export function SupportConversation({ ticketId, storeId, messages, admin = false }: {
  ticketId: string; storeId?: string; messages: SupportMessage[]; admin?: boolean;
}) {
  const scrollArea = useRef<HTMLDivElement>(null);
  const [atEnd, setAtEnd] = useState(true);
  const latest = messages.reduce<string | undefined>((id, message) => message.visibility === 'public'
    && message.direction === (admin ? 'inbound' : 'outbound') ? message.id : id, undefined);
  useSupportRead(ticketId, atEnd ? latest : undefined);

  useLayoutEffect(() => {
    const element = scrollArea.current;
    if (element && atEnd) element.scrollTop = element.scrollHeight;
  }, [messages, atEnd]);

  return <div className="flex h-[min(680px,73dvh)] min-h-[330px] min-w-0 flex-col bg-[#f7f4f1]">
    <div className="relative min-h-0 flex-1">
      <div ref={scrollArea} role="log" aria-label="Support conversation" tabIndex={0}
        onScroll={event => { const el = event.currentTarget; setAtEnd(el.scrollHeight - el.scrollTop - el.clientHeight < 36); }}
        className="h-full overflow-y-auto overscroll-contain p-3 sm:p-5">
        <div className="mx-auto max-w-3xl space-y-5">
          {messages.map(message => {
            const internal = message.visibility === 'internal';
            const support = message.direction === 'outbound' || message.direction === 'system';
            const own = !internal && (admin ? support : !support);
            const sender = internal ? 'Internal note' : own && !admin ? 'You' : message.author_email ?? (support ? 'KwikPages Support' : 'Merchant');
            const Icon = internal ? LockKeyhole : support ? Headphones : UserRound;
            return <article key={message.id} className={`flex items-end gap-2 ${internal ? 'justify-center' : own ? 'justify-end' : 'justify-start'}`}>
              {!own && !internal && <span className="mb-1 grid size-8 shrink-0 place-items-center rounded-xl bg-[#ebe2ed] text-[#65506b]"><Icon size={15} aria-hidden="true"/></span>}
              <div className={`min-w-0 max-w-[88%] rounded-2xl border px-3 py-2.5 text-sm leading-6 sm:max-w-[82%] sm:px-4 ${internal ? 'border-amber-200 bg-amber-50' : own ? 'rounded-br-md border-[#eee0eb] bg-[#f0e7f1]' : 'rounded-bl-md border-stone-200 bg-white'}`}>
                <div className="flex flex-wrap items-center gap-x-3 text-[11px] leading-5 text-stone-600">
                  <span className="font-semibold break-all">{internal && <Icon size={12} className="mr-1 inline" aria-hidden="true"/>}{sender}</span>
                  <time dateTime={message.created_at}>{new Date(message.created_at).toLocaleString()}</time>
                  {admin && message.channel === 'email' && <span>Email</span>}
                  {admin && message.delivery_status === 'failed' && <span className="text-rose-700">Email delivery failed</span>}
                </div>
                {message.body && <p className="mt-1 whitespace-pre-wrap [overflow-wrap:anywhere] text-stone-900">{message.body}</p>}
                {message.attachments.map(attachment => <SupportAttachmentLink key={attachment.id} ticketId={ticketId} storeId={storeId} admin={admin} attachment={attachment}/>)}
              </div>
            </article>;
          })}
          {messages.length === 0 && <p className="pt-10 text-center text-sm text-stone-600">No messages yet.</p>}
        </div>
      </div>
      {!atEnd && <button type="button" onClick={() => setAtEnd(true)}
        className="absolute bottom-2 right-4 flex min-h-9 items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 text-xs font-semibold text-stone-700 shadow">
        <ArrowDown size={14} />Latest messages
      </button>}
    </div>
    <div className="shrink-0 border-t border-stone-200 bg-[#fcfaf8] p-3 sm:p-4">
      <div className="mx-auto max-w-3xl"><SupportMessageComposer ticketId={ticketId} storeId={storeId} admin={admin}/></div>
    </div>
  </div>;
}
