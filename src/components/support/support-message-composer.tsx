'use client';

import { useState, type FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowUp, LockKeyhole, MessageCircle, Paperclip, X } from 'lucide-react';

type UploadedFile = { id: string; name: string; size: number };
const allowed = ['application/pdf','image/jpeg','image/png','image/webp','text/plain','text/csv'];
const maxSize = 10 * 1024 * 1024;

export function SupportMessageComposer({ ticketId, storeId, admin = false }: { ticketId: string; storeId?: string; admin?: boolean }) {
  const router = useRouter();
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [body, setBody] = useState('');
  const [internal, setInternal] = useState(false);
  const root = admin ? '/platform/support/tickets' : `/stores/${storeId}/support/tickets`;
  async function post(path: string, payload: unknown) {
    const response = await fetch(admin ? '/api/admin/support/attachments' : '/api/support/attachments', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ path: `${root}/${ticketId}${path}`, body: payload }) });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error ?? 'Support request failed');
    return result;
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError('');
    if (!body.trim() && files.length === 0) { setError('Write a message or attach a file.'); return; }
    setBusy(true);
    try {
      const ids: string[] = [];
      for (const file of files) {
        const signed = await post('/attachments/upload-url', { fileName: file.name, contentType: file.type, sizeBytes: file.size }) as { attachmentId: string; uploadUrl: string; contentType: string };
        const uploaded = await fetch(signed.uploadUrl, { method: 'PUT', headers: { 'content-type': signed.contentType }, body: file });
        if (!uploaded.ok) throw new Error(`Could not upload ${file.name}.`);
        await post(`/attachments/${signed.attachmentId}/complete`, {});
        ids.push(signed.attachmentId);
      }
      await post('/messages', { body: body.trim(), attachmentIds: ids, ...(admin ? { visibility: internal ? 'internal' : 'public' } : {}) });
      setBody('');
      setFiles([]);
      setBusy(false);
      router.refresh();
      window.dispatchEvent(new Event('support:activity'));
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not send your message.'); setBusy(false); }
  }
  function addFiles(list: FileList | null) {
    if (!list) return;
    const incoming = Array.from(list);
    if (files.length + incoming.length > 5) { setError('Attach up to 5 files per message.'); return; }
    const invalid = incoming.find((file) => !allowed.includes(file.type) || file.size > maxSize);
    if (invalid) { setError(`${invalid.name} is not supported. Use PDF, JPG, PNG, WEBP, TXT or CSV up to 10 MB.`); return; }
    setError(''); setFiles((current) => [...current, ...incoming]);
  }
  return <form onSubmit={submit} className="space-y-2">
    {admin && <div role="group" aria-label="Message type" className="inline-flex gap-1 rounded-lg bg-stone-100 p-1">
      <button type="button" aria-pressed={!internal} disabled={busy} onClick={() => setInternal(false)}
        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${!internal ? 'bg-white text-stone-900 shadow-sm' : 'text-stone-600'}`}><MessageCircle size={13}/>Reply to merchant</button>
      <button type="button" aria-pressed={internal} disabled={busy} onClick={() => setInternal(true)}
        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold ${internal ? 'bg-amber-100 text-amber-900 shadow-sm' : 'text-stone-600'}`}><LockKeyhole size={13}/>Internal note</button>
    </div>}
    <div className={`rounded-2xl border p-2 focus-within:border-brand-500 ${internal ? 'border-amber-200 bg-amber-50' : 'border-stone-200 bg-white'}`}>
      {files.length > 0 && <ul className="flex flex-wrap gap-2 px-1 pt-1">{files.map((file, index) => <li key={`${file.name}-${index}`} className="flex items-center gap-2 rounded-lg bg-stone-100 px-2.5 py-1 text-xs">
        <Paperclip size={12}/><span className="max-w-40 truncate">{file.name}</span>
        <button type="button" disabled={busy} aria-label={`Remove ${file.name}`} onClick={() => setFiles(current => current.filter((_, i) => i !== index))}><X size={14}/></button>
      </li>)}</ul>}
      <div className="flex items-end gap-1">
        <label title="Attach files" className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-xl text-stone-600 hover:bg-stone-100 focus-within:ring-2 focus-within:ring-brand-500">
          <Paperclip size={19} aria-hidden="true"/>
          <input type="file" aria-label="Attach files" multiple disabled={busy} accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,.csv" className="sr-only"
            onChange={event => { addFiles(event.target.files); event.currentTarget.value = ''; }}/>
        </label>
        <textarea name="body" aria-label={internal ? 'Write an internal note' : 'Write a message'} rows={2} maxLength={10000} value={body} disabled={busy}
          onChange={event => setBody(event.target.value)}
          onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }}
          placeholder={internal ? 'Write an internal note...' : 'Write a message...'}
          className="max-h-40 min-h-11 min-w-0 flex-1 resize-y bg-transparent px-1.5 py-2 text-sm text-stone-900 outline-none"/>
        <button type="submit" disabled={busy || (!body.trim() && !files.length)} aria-label={internal ? 'Send internal note' : 'Send reply'} title={internal ? 'Send internal note' : 'Send reply'}
          className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#2b252a] text-white hover:bg-[#4b3746] disabled:opacity-40"><ArrowUp size={20}/></button>
      </div>
    </div>
    {busy && <p role="status" className="text-xs text-stone-600">Sending message...</p>}
    {error && <p role="alert" className="text-xs text-rose-700">{error}</p>}
  </form>;
}

export function SupportAttachmentLink({ ticketId, storeId, attachment, admin = false }: { ticketId: string; storeId?: string; attachment: { id:string; file_name:string; size_bytes:number|string }; admin?: boolean }) {
  async function download() {
    const root = admin ? `/platform/support/tickets/${ticketId}` : `/stores/${storeId}/support/tickets/${ticketId}`;
    const response=await fetch(`${admin?'/api/admin/support/attachments':'/api/support/attachments'}?path=${encodeURIComponent(`${root}/attachments/${attachment.id}/download`)}`);
    const data=await response.json(); if(response.ok&&data.url)window.open(data.url,'_blank','noopener,noreferrer');
  }
  return <button type="button" onClick={download} className="mt-2 flex items-center gap-1.5 rounded-lg border border-gray-200 bg-white px-2.5 py-1.5 text-left text-xs font-medium text-blue-700 hover:bg-blue-50"><Paperclip size={13}/><span className="max-w-64 truncate">{attachment.file_name}</span><span className="text-gray-400">({Math.ceil(Number(attachment.size_bytes)/1024)} KB)</span></button>;
}

export function SupportTicketComposer({ storeId }: { storeId:string }) {
  const [files,setFiles]=useState<File[]>([]); const [busy,setBusy]=useState(false); const [error,setError]=useState('');
  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); const data=new FormData(event.currentTarget); const subject=String(data.get('subject')??'').trim(); const message=String(data.get('message')??'').trim();
    if(!subject||!message){setError('Add a subject and describe what you need help with.');return;}
    setBusy(true);
    try {
      const created=await fetch('/api/support/attachments',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({path:`/stores/${storeId}/support/tickets`,body:{subject,message,category:String(data.get('category')??'other'),priority:String(data.get('priority')??'normal'),clientRequestId:crypto.randomUUID()}})});
      const ticketResult=await created.json(); if(!created.ok)throw new Error(ticketResult.error??'Could not create support request.');
      const ticketId=String(ticketResult.ticket.id); const ids:string[]=[];
      for(const file of files){const signedResponse=await fetch('/api/support/attachments',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({path:`/stores/${storeId}/support/tickets/${ticketId}/attachments/upload-url`,body:{fileName:file.name,contentType:file.type,sizeBytes:file.size}})});const signed=await signedResponse.json();if(!signedResponse.ok)throw new Error(signed.error??`Could not prepare ${file.name}.`);const uploaded=await fetch(signed.uploadUrl,{method:'PUT',headers:{'content-type':signed.contentType},body:file});if(!uploaded.ok)throw new Error(`Could not upload ${file.name}.`);const completed=await fetch('/api/support/attachments',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({path:`/stores/${storeId}/support/tickets/${ticketId}/attachments/${signed.attachmentId}/complete`,body:{}})});if(!completed.ok)throw new Error(`Could not finish uploading ${file.name}.`);ids.push(signed.attachmentId);}
      if(ids.length){const attached=await fetch('/api/support/attachments',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({path:`/stores/${storeId}/support/tickets/${ticketId}/messages`,body:{body:'',attachmentIds:ids}})});if(!attached.ok)throw new Error('The request was created, but the attachments could not be linked. Open the request and attach them in a reply.');}
      window.location.assign(`/help-support/${ticketId}`);
    }catch(cause){setError(cause instanceof Error?cause.message:'Could not submit the request.');setBusy(false);}
  }
  function addFiles(list:FileList|null){if(!list)return;const incoming=Array.from(list);if(files.length+incoming.length>5){setError('Attach up to 5 files.');return;}const bad=incoming.find(file=>!allowed.includes(file.type)||file.size>maxSize);if(bad){setError(`${bad.name} is not supported. Use PDF, JPG, PNG, WEBP, TXT or CSV up to 10 MB.`);return;}setError('');setFiles(current=>[...current,...incoming]);}
  return <form onSubmit={submit} className="mt-4 space-y-3"><label className="block text-sm font-medium">Subject<input required name="subject" maxLength={180} className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2"/></label><label className="block text-sm font-medium">Category<select name="category" className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2">{[['account','Account & Login'],['storefront','Website Editor & Themes'],['products','Products & Inventory'],['orders','Orders'],['payments','Payments'],['shipping','Shipping & Delivery'],['domains','Domains'],['billing','Billing & Subscriptions'],['snapbot','SnapBot AI'],['technical','Technical Issue'],['other','Other']].map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label><label className="block text-sm font-medium">Priority<select name="priority" className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2"><option value="normal">Normal</option><option value="low">Low</option><option value="high">High</option><option value="urgent">Urgent</option></select></label><label className="block text-sm font-medium">How can we help?<textarea required name="message" rows={5} maxLength={10000} className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2"/></label>{files.length>0&&<ul className="flex flex-wrap gap-2">{files.map((file,index)=><li key={`${file.name}-${index}`} className="rounded-lg bg-gray-100 px-2.5 py-1.5 text-xs">{file.name}<button type="button" className="ml-2" onClick={()=>setFiles(current=>current.filter((_,i)=>i!==index))}>Remove</button></li>)}</ul>}{error&&<p role="alert" className="text-xs text-rose-700">{error}</p>}<div className="flex flex-wrap items-center justify-between gap-2"><label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium"><Paperclip size={14}/>Attach files<input type="file" multiple accept=".pdf,.jpg,.jpeg,.png,.webp,.txt,.csv" className="sr-only" onChange={event=>{addFiles(event.target.files);event.currentTarget.value='';}}/></label><button disabled={busy} className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold disabled:opacity-60">{busy?'Submitting…':'Submit support request'}</button></div><p className="text-xs text-gray-500">Up to 5 files, 10 MB each. PDF, JPG, PNG, WEBP, TXT and CSV.</p></form>;
}
