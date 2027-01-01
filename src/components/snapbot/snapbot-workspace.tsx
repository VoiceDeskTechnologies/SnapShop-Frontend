'use client';

import { useEffect, useRef, useState, type FormEvent } from 'react';
import Link from 'next/link';
import { ArrowUp, Bot, FilePlus2, LoaderCircle, MessageCircle, PanelLeft, Sparkles, Store } from 'lucide-react';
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
  const [railCollapsed, setRailCollapsed] = useState(false);
  const threadRef = useRef<HTMLDivElement>(null);

  useEffect(() => { const thread = threadRef.current; if (thread) thread.scrollTop = thread.scrollHeight; }, [messages, pending]);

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

  const history = <div className="flex h-full min-h-0 flex-col p-3 sm:p-4">
    <button type="button" onClick={() => void newConversation()} disabled={pending}
      className="flex min-h-11 items-center justify-center gap-2 rounded-xl bg-[#382c45] px-3 text-sm font-semibold text-[#f4eaff] hover:bg-[#4a375c] disabled:opacity-50">
      <FilePlus2 size={16}/>New conversation
    </button>
    <h2 className="mb-2 mt-5 px-2 text-xs font-semibold text-[#c0afce]">Recent chats</h2>
    <div className="min-h-0 flex-1 space-y-1 overflow-y-auto overscroll-contain">
      {conversations.map(item => <button key={item.id} type="button" onClick={() => void selectConversation(item.id)}
        aria-current={conversationId === item.id ? 'true' : undefined} disabled={pending}
        className={`flex min-h-10 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm transition disabled:opacity-50 ${conversationId === item.id ? 'bg-[#302733] text-white' : 'text-[#d2c7da] hover:bg-[#251f2c]'}`}>
        <MessageCircle size={14} className="shrink-0 text-[#bf97da]"/><span className="truncate">{item.title}</span>
      </button>)}
      {conversations.length === 0 && <p className="px-2 py-3 text-xs text-[#b9afc1]">Your conversations will appear here.</p>}
    </div>
    <Link href="/online-store/editor" className="mt-4 flex min-h-10 items-center gap-2 rounded-lg border border-[#3c3244] px-3 text-xs font-medium text-[#e4d4ed] hover:bg-[#302733]"><Store size={14}/>Open website editor</Link>
  </div>;

  return <section className="overflow-hidden rounded-[26px] border border-[#33283e] bg-[#17141d] text-[#f5edf9] shadow-xl">
    <header className="flex min-h-14 items-center justify-between gap-3 border-b border-[#33283e] bg-[#1d1823] px-3 sm:px-5">
      <div className="flex min-w-0 items-center gap-2.5">
        <button type="button" onClick={() => setHistoryOpen(value => !value)} className="grid size-10 shrink-0 place-items-center rounded-lg text-[#e4d4ed] hover:bg-[#352b3d] lg:hidden"
          aria-label={historyOpen ? 'Close conversation history' : 'Open conversation history'} aria-expanded={historyOpen}><PanelLeft size={17}/></button>
        <button type="button" onClick={() => setRailCollapsed(value => !value)} className="hidden size-10 shrink-0 place-items-center rounded-lg text-[#e4d4ed] hover:bg-[#352b3d] lg:grid"
          aria-label={railCollapsed ? 'Open conversation history' : 'Close conversation history'} aria-expanded={!railCollapsed}><PanelLeft size={17}/></button>
        <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-[#382c45] text-[#e1b9ff]"><Bot size={17}/></span>
        <h2 className="truncate text-sm font-semibold">SnapBot</h2>
      </div>
      <button type="button" onClick={() => void newConversation()} disabled={pending}
        className="inline-flex min-h-10 shrink-0 items-center gap-1.5 rounded-lg px-2 text-xs font-semibold text-[#ead5fa] hover:bg-[#352b3d] disabled:opacity-50">
        <FilePlus2 size={14}/>New chat
      </button>
    </header>
    {historyOpen && <div className="max-h-64 overflow-y-auto border-b border-[#33283e] bg-[#1d1823] lg:hidden">{history}</div>}
    <div className={`grid h-[clamp(470px,72dvh,760px)] min-w-0 ${railCollapsed ? 'grid-cols-1' : 'lg:grid-cols-[220px_minmax(0,1fr)]'}`}>
      {!railCollapsed && <aside className="hidden min-h-0 border-r border-[#33283e] bg-[#1b1722] lg:block" aria-label="Conversation history">{history}</aside>}
      <div className="flex min-h-0 min-w-0 flex-col bg-[radial-gradient(ellipse_at_70%_0%,#332043_0%,#21192b_40%,#18141e_72%)]">
        {!status.available && <p role="status" className="mx-3 mt-3 rounded-xl border border-[#63474b] bg-[#35262e] px-4 py-3 text-xs leading-5 text-[#f2d5c6]">{statusText[status.reason ?? ''] || 'SnapBot setup is incomplete.'}</p>}
        {error && <p role="alert" className="mx-3 mt-3 rounded-xl border border-[#79495e] bg-[#44283b] px-4 py-3 text-xs leading-5 text-[#ffdde8]">{error}</p>}
        <div ref={threadRef} role="log" aria-label="SnapBot conversation" className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 py-7 sm:px-8">
          {messages.length === 0 ? <div className="mx-auto flex min-h-full max-w-2xl flex-col items-center justify-center py-5 text-center">
            <span className="grid size-14 place-items-center rounded-2xl border border-[#614577] bg-[#3b2b49] text-[#e4bcff]"><Sparkles size={25}/></span>
            <h1 className="mt-5 text-2xl font-semibold tracking-tight sm:text-4xl">What are you building?</h1>
            <p className="mt-2 text-sm leading-6 text-[#cfc1d8]">Start with your storefront idea, audience, or style.</p>
            <div className="mt-6 grid w-full grid-cols-2 gap-2">
              {suggestions.map(suggestion => <button key={suggestion} type="button" onClick={() => setDraft(suggestion)}
                className="min-h-12 rounded-xl border border-[#584566] bg-[#2a2334] px-3 py-2 text-left text-xs font-medium text-[#ece2f2] hover:border-[#bb93d3] hover:bg-[#3a2e47]">{suggestion}</button>)}
            </div>
          </div> : <div className="mx-auto max-w-3xl space-y-5">
            {messages.map(message => <article key={message.id} className={`flex items-end gap-2.5 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {message.role === 'assistant' && <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-[#3c2e49] text-[#e4bcff]"><Bot size={16}/></span>}
              <div className={`max-w-[87%] rounded-2xl border px-4 py-3 text-sm leading-6 ${message.role === 'user' ? 'rounded-br-md border-[#715590] bg-[#3f2e54]' : 'rounded-bl-md border-[#483b56] bg-[#25202d]'}`}>
                <p className="mb-1 text-xs font-semibold text-[#d6b8e8]">{message.role === 'user' ? 'You' : 'SnapBot'}</p>
                <p className="whitespace-pre-wrap [overflow-wrap:anywhere]">{message.content}</p>
              </div>
            </article>)}
          </div>}
          {pending && <div className="mx-auto mt-4 flex max-w-3xl items-center gap-2 text-xs text-[#d6b8e8]"><LoaderCircle size={15} className="animate-spin"/>SnapBot is thinking</div>}
        </div>
        <div className="shrink-0 px-3 pb-3 pt-2 sm:px-7 sm:pb-5">
          <form onSubmit={send} className="mx-auto max-w-3xl">
            <label className="sr-only" htmlFor="snapbot-message">Message SnapBot</label>
            <div className="flex items-end gap-1.5 rounded-2xl border border-[#654b79] bg-[#241c2e] p-2 ring-[#8a69a3] focus-within:ring-2">
              <textarea id="snapbot-message" value={draft} onChange={event => setDraft(event.target.value)}
                onKeyDown={event => { if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); event.currentTarget.form?.requestSubmit(); } }}
                rows={2} maxLength={12000} placeholder="Message SnapBot"
                className="max-h-36 min-h-11 min-w-0 flex-1 resize-y bg-transparent px-2 py-2 text-sm outline-none placeholder:text-[#bdadc9]"/>
              <button type="submit" disabled={!status.available || pending || !draft.trim()} aria-label="Send message"
                className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#d9b4fa] text-[#251c2d] hover:bg-[#eacfff] disabled:opacity-40"><ArrowUp size={19}/></button>
            </div>
            <p className="mt-2 text-center text-xs text-[#bdaec8]">Enter to send. Shift + Enter for a new line.</p>
          </form>
        </div>
      </div>
    </div>
  </section>;
}
