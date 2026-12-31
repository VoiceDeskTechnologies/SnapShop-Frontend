import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { SupportAttachmentLink, SupportMessageComposer } from '@/components/support/support-message-composer';
import { Card, ErrorState, PageHeader } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

type Ticket = { ticket: { id:string; subject:string; priority:string; status:string; created_at:string }; messages: { id:string; author_email:string|null; body:string; created_at:string; attachments:{id:string;file_name:string;content_type:string;size_bytes:number|string}[] }[] };
export default async function MerchantTicketPage({ params }: { params:Promise<{ticketId:string}> }) {
  const {ticketId}=await params; const ctx=await getContext(); const result=await api<Ticket>(`/stores/${ctx.store.id}/support/tickets/${ticketId}`);
  if(!result.ok){if(result.status===404)notFound();return <ErrorState message="Support request could not be loaded."/>;}
  return <div className="mx-auto max-w-4xl"><Link href="/help-support" className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"><ArrowLeft className="size-4"/>Your requests</Link><PageHeader title={result.data.ticket.subject} description={`Opened ${new Date(result.data.ticket.created_at).toLocaleDateString()} · ${result.data.ticket.priority} priority`}/><div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_260px]"><div className="space-y-3">{result.data.messages.map(message=><article key={message.id} className="rounded-xl border border-gray-200 bg-white p-4"><div className="flex justify-between gap-3 text-xs text-gray-500"><b>{message.author_email??'KwikPages Support'}</b><time>{new Date(message.created_at).toLocaleString()}</time></div>{message.body&&<p className="mt-3 whitespace-pre-wrap text-sm leading-6">{message.body}</p>}{message.attachments.map(attachment=><SupportAttachmentLink key={attachment.id} ticketId={ticketId} storeId={ctx.store.id} attachment={attachment}/>)}</article>)}<Card><h2 className="font-semibold">Reply to support</h2><div className="mt-3"><SupportMessageComposer ticketId={ticketId} storeId={ctx.store.id}/><p className="mt-2 text-xs text-gray-500">Up to 5 files per message, 10 MB each. PDF, JPG, PNG, WEBP, TXT and CSV.</p></div></Card></div><Card className="h-fit"><h2 className="font-semibold">Request status</h2><p className="mt-2 rounded-full bg-gray-100 px-3 py-2 text-center text-sm capitalize">{result.data.ticket.status.replace('_',' ')}</p><p className="mt-3 text-xs leading-5 text-gray-500">When support replies, the message will appear here.</p></Card></div></div>;
}
