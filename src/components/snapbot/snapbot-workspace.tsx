'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowUp, Bot, Check, ChevronDown, Circle, FilePlus2, Globe2, ImagePlus, LoaderCircle, MessageCircle, PanelLeft, Sparkles, Store, WandSparkles, X } from 'lucide-react';
import { createSnapbotConversation, getSnapbotMessages, sendSnapbotMessage } from '@/app/actions';

type Conversation = { id: string; title: string; created_at: string; updated_at: string };
type Message = { id: string; role: 'user' | 'assistant'; content: string; created_at: string };
type Status = { available: boolean; reason: string | null; provider: string; modelConfigured: boolean };
const suggestions = ['Build a luxury skincare store', 'Create a fashion boutique', 'Design a restaurant website', 'Build a professional portfolio'];

const statusText: Record<string, string> = {
  model_not_configured: 'SnapBot needs an AI model name in the API environment.',
  provider_key_not_configured: 'SnapBot needs a Gemini API key in the API environment.',
  provider_not_supported: 'The configured AI provider is not supported yet.',
  plan_not_active: 'Choose an active plan to use SnapBot.',
  credits_not_configured: 'SnapBot credits have not been configured for this plan yet.',
  operation_not_configured: 'SnapBot message credit cost has not been configured yet.',
  insufficient_credits: 'This store has used its available SnapBot credits.',
};

export function SnapbotWorkspace({ initialConversations, initialConversationId, initialMessages, status }: {
  initialConversations: Conversation[]; initialConversationId: string | null; initialMessages: Message[]; status: Status;
}) {
  const [conversations, setConversations] = useState(initialConversations);
  const [conversationId, setConversationId] = useState(initialConversationId);
  const [messages, setMessages] = useState(initialMessages);
  const [draft, setDraft] = useState('');
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const [historyOpen, setHistoryOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => { endRef.current?.scrollIntoView({ behavior: pending ? 'smooth' : 'auto', block: 'end' }); }, [messages, pending]);

  async function selectConversation(id: string) {
    setError('');
    const result = await getSnapbotMessages(id);
    if (!result.ok) { setError('Could not load this conversation.'); return; }
    setConversationId(id);
    setMessages(result.items);
    setHistoryOpen(false);
  }

  async function newConversation() {
    const result = await createSnapbotConversation();
    if (!result.ok) { setError('Could not create a conversation.'); return; }
    const now = new Date().toISOString();
    const item = { id: result.id, title: result.title, created_at: now, updated_at: now };
    setConversations((items) => [item, ...items]);
    setConversationId(item.id);
    setMessages([]);
    setDraft('');
    setError('');
    setHistoryOpen(false);
  }

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const content = draft.trim();
    if (!content || pending || !status.available) return;
    setPending(true);
    setDraft('');
    setError('');
    let activeConversationId = conversationId;
    if (!activeConversationId) {
      const created = await createSnapbotConversation();
      if (!created.ok) { setPending(false); setError('Could not create a conversation.'); return; }
      activeConversationId = created.id;
      const item = { id: created.id, title: content.slice(0, 80), created_at: new Date().toISOString(), updated_at: new Date().toISOString() };
      setConversations((items) => [item, ...items]);
      setConversationId(created.id);
    }
    setMessages((items) => [...items, { id: `pending-${Date.now()}`, role: 'user', content, created_at: new Date().toISOString() }]);
    const result = await sendSnapbotMessage(activeConversationId, content);
    if (!result.ok) {
      const friendly = statusText[result.error];
      setError(friendly ?? (result.error === 'ai_provider_error' ? 'SnapBot could not get a response. Your credits were returned; please try again.' : 'SnapBot could not send your message.'));
    } else {
      setMessages((items) => [...items, result.message]);
      setConversations((items) => items.map((item) => item.id === activeConversationId ? { ...item, updated_at: new Date().toISOString(), title: item.title === 'New conversation' ? content.slice(0, 80) : item.title } : item));
    }
    setPending(false);
  }

  const history = <>
    <button type="button" onClick={() => void newConversation()} className="flex min-h-10 w-full items-center justify-center gap-2 rounded-xl bg-[#f27f5d] px-3 text-xs font-semibold text-white shadow-sm transition hover:bg-[#e76f4d] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#f27f5d] focus-visible:ring-offset-2"><FilePlus2 size={15}/>New conversation</button>
    <div className="mb-2 mt-6 flex items-center justify-between"><h2 className="text-[10px] font-bold uppercase tracking-[.14em] text-[#91877f]">Recent chats</h2><span className="text-[10px] text-[#aaa19b]">{conversations.length}</span></div>
    <div className="space-y-1.5">{conversations.map((item) => <button key={item.id} type="button" onClick={() => void selectConversation(item.id)} className={`flex min-h-10 w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-xs transition ${conversationId === item.id ? 'bg-white font-semibold text-[#713d2d] shadow-sm ring-1 ring-[#eee3dc]' : 'text-[#675f59] hover:bg-white/80'}`}><MessageCircle size={14} className="shrink-0 opacity-65"/><span className="truncate">{item.title}</span></button>)}{conversations.length === 0 && <p className="rounded-xl px-3 py-3 text-xs leading-5 text-[#817871]">Your chats will show up here.</p>}</div>
  </>;

  return <section className="overflow-hidden rounded-[24px] border border-[#e9e1db] bg-white shadow-[0_20px_60px_rgba(52,36,27,.08)]">
    <header className="flex min-h-[76px] items-center justify-between gap-3 border-b border-[#eee8e3] bg-gradient-to-r from-white via-white to-[#fff9f5] px-4 py-3 sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-[#ffb18f] to-[#eb7858] text-white shadow-sm"><Bot className="size-5"/></span>
        <div className="min-w-0"><h2 className="truncate text-sm font-bold tracking-tight text-[#2e2926]">SnapBot</h2><p className="mt-0.5 truncate text-[11px] text-[#827971]">Your storefront planning assistant</p></div>
        <span className={`ml-1 hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-semibold sm:inline-flex ${status.available ? 'bg-emerald-50 text-emerald-800' : 'bg-amber-50 text-amber-800'}`}><span className={`size-1.5 rounded-full ${status.available ? 'bg-emerald-500' : 'bg-amber-500'}`}/>{status.available ? 'Ready' : 'Setup needed'}</span>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        <button type="button" onClick={() => setHistoryOpen((value) => !value)} aria-expanded={historyOpen} aria-label={historyOpen ? 'Close conversation history' : 'Open conversation history'} className="grid size-10 place-items-center rounded-xl border border-[#eee7e1] bg-white text-[#625a54] transition hover:bg-[#fff7f2] lg:hidden">{historyOpen ? <X size={17}/> : <PanelLeft size={17}/>}</button>
        <button type="button" onClick={() => void newConversation()} className="inline-flex min-h-10 items-center gap-2 rounded-xl border border-[#eddfd6] bg-white px-3 text-xs font-semibold text-[#703e2e] transition hover:bg-[#fff7f2]"><FilePlus2 size={14}/><span className="hidden sm:inline">New chat</span><span className="sm:hidden">New</span></button>
      </div>
    </header>

    {historyOpen && <div className="border-b border-[#eee8e3] bg-[#faf8f6] p-4 lg:hidden">{history}</div>}

    <div className="grid min-h-[min(740px,calc(100dvh-270px))] lg:grid-cols-[230px_minmax(0,1fr)] xl:grid-cols-[250px_minmax(0,1fr)_255px]">
      <aside className="hidden bg-[#faf8f6] p-4 lg:block lg:border-r lg:border-[#eee8e3]">{history}<div className="mt-6 border-t border-[#eae3dd] pt-4"><Link href="/online-store/editor" className="inline-flex items-center gap-2 rounded-lg px-1 py-2 text-xs font-semibold text-[#974b34] hover:text-[#713821]"><Store size={14}/>Open website editor <span aria-hidden="true">→</span></Link></div></aside>

      <div className="flex min-h-[560px] min-w-0 flex-col bg-[#fffdfc] lg:min-h-0">
        {!status.available && <div role="status" className="mx-4 mt-4 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs leading-5 text-amber-950 sm:mx-6"><span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-white text-amber-700"><Sparkles size={13}/></span><p>{statusText[status.reason ?? ''] || 'SnapBot setup is incomplete.'}</p></div>}
        {error && <div role="alert" className="mx-4 mt-4 rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs leading-5 text-rose-900 sm:mx-6">{error}</div>}

        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-7 lg:px-8 lg:py-8">
          {messages.length === 0 ? <div className="mx-auto flex min-h-[390px] max-w-2xl flex-col justify-center py-5">
            <span className="grid size-12 place-items-center rounded-[18px] bg-[#fff0e9] text-[#db7654]"><WandSparkles size={22}/></span>
            <p className="mt-5 text-xs font-semibold uppercase tracking-[.14em] text-[#a3654e]">A fresh start</p>
            <h1 className="mt-2 max-w-xl text-2xl font-semibold tracking-tight text-[#292522] sm:text-3xl">What are you imagining for your store?</h1>
            <p className="mt-3 max-w-lg text-sm leading-6 text-[#776f69]">Describe your idea, audience, or style. SnapBot can help you shape a clear starting point for your storefront.</p>
            <div className="mt-7 grid gap-2 sm:grid-cols-2">{suggestions.map((suggestion) => <button key={suggestion} type="button" onClick={() => setDraft(suggestion)} className="group flex min-h-12 items-center justify-between gap-3 rounded-xl border border-[#ebe3dd] bg-white px-3.5 py-3 text-left text-xs font-medium text-[#504842] transition hover:border-[#eaa183] hover:bg-[#fff9f5]"><span>{suggestion}</span><ChevronDown className="size-3.5 -rotate-90 shrink-0 text-[#b48773] transition group-hover:translate-x-0.5"/></button>)}</div>
          </div> : <div className="mx-auto max-w-3xl space-y-6">{messages.map((message) => <article key={message.id} className={`flex items-end gap-2.5 sm:gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            {message.role === 'assistant' && <span className="mb-1 grid size-8 shrink-0 place-items-center rounded-xl bg-[#fff0e9] text-[#d87350]"><Bot size={16}/></span>}
            <div className={`max-w-[88%] rounded-[20px] px-4 py-3 text-sm leading-6 shadow-sm sm:max-w-[78%] sm:px-5 ${message.role === 'user' ? 'rounded-br-md bg-[#302b28] text-white' : 'rounded-bl-md border border-[#eee7e1] bg-white text-[#38332f]'}`}><p className={`mb-1.5 text-[10px] font-semibold ${message.role === 'user' ? 'text-white/60' : 'text-[#9b6a54]'}`}>{message.role === 'user' ? 'You' : 'SnapBot'}</p><p className="whitespace-pre-wrap">{message.content}</p></div>
            {message.role === 'user' && <span className="mb-1 grid size-8 shrink-0 place-items-center rounded-full bg-[#e9dfd8] text-[10px] font-bold text-[#66574e]">You</span>}
          </article>)}
          {pending && <div className="flex items-end gap-2.5"><span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#fff0e9] text-[#d87350]"><Bot size={16}/></span><div className="inline-flex items-center gap-2 rounded-2xl rounded-bl-md border border-[#eee7e1] bg-white px-4 py-3 text-xs text-[#726861]"><LoaderCircle size={14} className="animate-spin text-[#d87350]"/>Thinking through your idea…</div></div>}
          <div ref={endRef}/>
          </div>}
        </div>

        <div className="border-t border-[#eee8e3] bg-white/95 p-3 sm:p-4">
          <form onSubmit={send} className="mx-auto max-w-3xl">
            <label className="sr-only" htmlFor="snapbot-message">Message SnapBot</label>
            <div className="flex items-end gap-2 rounded-[20px] border border-[#e6ddd6] bg-[#fbfaf9] p-2 shadow-[0_4px_16px_rgba(52,36,27,.04)] transition focus-within:border-[#e99a79] focus-within:bg-white focus-within:ring-4 focus-within:ring-[#f8e9e1]">
              <textarea id="snapbot-message" value={draft} onChange={(event) => setDraft(event.target.value)} onKeyDown={(event) => { if (event.key === 'Enter' && !event.shiftKey) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }} rows={2} maxLength={12000} placeholder={status.available ? 'Message SnapBot…' : 'SnapBot will be ready when setup is complete…'} className="max-h-40 min-h-11 min-w-0 flex-1 resize-y border-0 bg-transparent px-2.5 py-2 text-sm text-[#302b28] outline-none placeholder:text-[#a59b94]" />
              <button type="submit" disabled={!status.available || pending || !draft.trim()} aria-label="Send message" className="grid size-11 shrink-0 place-items-center rounded-[14px] bg-[#ed845f] text-white shadow-sm transition hover:bg-[#dd704d] disabled:cursor-not-allowed disabled:opacity-40"><ArrowUp size={18}/></button>
            </div>
            <div className="mt-2 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 px-1"><p className="text-[10px] text-[#958b84]">Enter to send · Shift + Enter for a new line</p><p className="text-[10px] text-[#a39a94]">Avoid passwords and private customer details</p></div>
          </form>
        </div>
      </div>

      <aside className="hidden border-l border-[#eee8e3] bg-[#faf8f6] p-4 xl:block">
        <div className="flex items-center gap-2"><span className="grid size-8 place-items-center rounded-xl bg-white text-[#a35c42] shadow-sm"><Store size={15}/></span><div><h2 className="text-xs font-bold text-[#36302c]">Your storefront</h2><p className="mt-0.5 text-[10px] text-[#887e77]">Planning workspace</p></div></div>
        <div className="mt-5 rounded-2xl border border-[#ebe4de] bg-white p-4"><p className="text-[10px] font-bold uppercase tracking-[.13em] text-[#a36b54]">How it works</p><div className="mt-4 space-y-4">{['Share your vision', 'Plan the storefront', 'Continue in the editor'].map((item, index) => <div key={item} className="flex items-start gap-3"><span className={`mt-0.5 grid size-5 shrink-0 place-items-center rounded-full ${index === 0 ? 'bg-[#fff0e9] text-[#ba6547]' : 'bg-[#f3f0ed] text-[#9d938c]'}`}>{index === 0 ? <Check size={12}/> : <Circle size={10}/>}</span><p className="text-xs leading-5 text-[#5f5751]">{item}</p></div>)}</div><p className="mt-4 border-t border-[#f0ebe7] pt-3 text-[10px] leading-4 text-[#8b8179]">Use your storefront plan as a guide while you customize and publish your design in the website editor.</p></div>
        <div className="mt-4 rounded-2xl border border-[#ebe4de] bg-white p-4"><p className="text-[10px] font-bold uppercase tracking-[.13em] text-[#a36b54]">Coming later</p><div className="mt-3 space-y-2.5 text-[11px] text-[#766d66]"><p className="flex items-center gap-2"><ImagePlus size={14} className="text-[#a87964]"/>Image references</p><p className="flex items-center gap-2"><Globe2 size={14} className="text-[#a87964]"/>Website link analysis</p></div></div>
        <Link href="/online-store/editor" className="mt-4 flex min-h-10 items-center justify-center gap-2 rounded-xl border border-[#e8dcd3] bg-white px-3 text-xs font-semibold text-[#754530] transition hover:bg-[#fff7f2]"><Store size={14}/>Open website editor</Link>
      </aside>
    </div>
  </section>;
}
