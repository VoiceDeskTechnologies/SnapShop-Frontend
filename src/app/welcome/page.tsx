import { redirect } from 'next/navigation';
import { api } from '@/lib/api';
import { getIdentity } from '@/lib/session';
import { WelcomeFlow } from './welcome-flow';

export default async function WelcomePage({ searchParams }: { searchParams: Promise<{ storeName?: string }> }) {
  const [{ user }, query] = await Promise.all([getIdentity(), searchParams]);
  const me = await api<{ stores: unknown[] }>('/me');
  if (me.ok && me.data.stores.length) redirect('/dashboard');
  return <WelcomeFlow name={user.name ?? ''} storeName={query.storeName ?? user.businessName ?? ''}/>;
}
