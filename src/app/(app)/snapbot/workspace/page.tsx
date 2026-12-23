import { PageHeader } from '@/components/ui/ui';
import { SnapbotWorkspace } from '@/components/snapbot/snapbot-workspace';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

interface Conversation { id: string; title: string; created_at: string; updated_at: string }
interface Message { id: string; role: 'user' | 'assistant'; content: string; created_at: string }
interface SnapbotStatus { available: boolean; reason: string | null; provider: string; modelConfigured: boolean }

export default async function SnapbotWorkspacePage({ searchParams }: { searchParams: Promise<{ conversation?: string }> }) {
  const [{ store }, query] = await Promise.all([getContext(), searchParams]);
  const [conversationResult, statusResult] = await Promise.all([
    api<{ items: Conversation[] }>(`/stores/${store.id}/snapbot/conversations`),
    api<SnapbotStatus>(`/stores/${store.id}/snapbot/status`),
  ]);
  const conversations = conversationResult.ok ? conversationResult.data.items : [];
  const selected = conversations.find((item) => item.id === query.conversation) ?? conversations[0];
  const messageResult = selected ? await api<{ items: Message[] }>(`/stores/${store.id}/snapbot/conversations/${selected.id}/messages`) : null;
  const status = statusResult.ok ? statusResult.data : { available: false, reason: statusResult.error, provider: 'gemini', modelConfigured: false };

  return <>
    <PageHeader title="SnapBot AI" description={`Plan a storefront for ${store.name} and shape the customer experience.`} />
    <SnapbotWorkspace initialConversations={conversations} initialConversationId={selected?.id ?? null} initialMessages={messageResult?.ok ? messageResult.data.items : []} status={status} />
  </>;
}
