'use client';

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';

type Snapshot = { revision: string; count: number };
const SupportLive = createContext<{ count: number; scope: string }>({ count: 0, scope: '' });

export function SupportLiveProvider({ scope, children }: { scope: string; children: ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const snapshot = useRef<Snapshot | null>(null);
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!scope) return;
    let stopped = false;
    let request: AbortController | undefined;
    let timer: ReturnType<typeof setTimeout> | undefined;

    async function update(immediate = false) {
      if (stopped || document.visibilityState !== 'visible') return;
      const controller = new AbortController();
      request = controller;
      const params = new URLSearchParams({ store: scope });
      const previous = snapshot.current;
      if (!immediate && previous) {
        params.set('since', previous.revision);
        params.set('count', String(previous.count));
      }
      let retry = 0;
      try {
        const response = await fetch('/api/support/live?' + params.toString(), { cache: 'no-store', signal: controller.signal });
        if (response.status === 401 || response.status === 403) return;
        if (!response.ok) throw new Error('Could not load unread support messages');
        const data = await response.json() as Snapshot;
        if (stopped || controller.signal.aborted) return;
        snapshot.current = data;
        setCount(data.count);
        if (previous && data.revision !== previous.revision && /^\/(admin\/support|help-support)(\/|$)/.test(pathname)) router.refresh();
      } catch {
        retry = 5000;
      }
      if (!stopped && !controller.signal.aborted) timer = setTimeout(() => void update(), retry);
    }

    function reconnect() {
      request?.abort();
      clearTimeout(timer);
      if (document.visibilityState === 'visible') void update(true);
    }

    void update(true);
    document.addEventListener('visibilitychange', reconnect);
    window.addEventListener('support:activity', reconnect);
    return () => {
      stopped = true;
      request?.abort();
      clearTimeout(timer);
      document.removeEventListener('visibilitychange', reconnect);
      window.removeEventListener('support:activity', reconnect);
    };
  }, [pathname, router, scope]);

  return <SupportLive.Provider value={{ count, scope }}>{children}</SupportLive.Provider>;
}

export function SupportUnreadBadge() {
  const { count } = useContext(SupportLive);
  if (count < 1) return null;
  return <span className="shrink-0 rounded-full bg-[#ffe1d4] px-1.5 py-0.5 text-[10px] font-bold tabular-nums text-[#8c3b25]"
    aria-label={count > 20 ? 'More than 20 unread support messages' : `${count} unread support ${count === 1 ? 'message' : 'messages'}`}>
    {count > 20 ? '20+' : count}
  </span>;
}

export function useSupportRead(ticketId: string, messageId: string | undefined) {
  const { scope } = useContext(SupportLive);
  useEffect(() => {
    if (!scope || !messageId) return;
    const controller = new AbortController();
    let marked = false;
    let saving = false;
    async function mark() {
      if (marked || saving || document.visibilityState !== 'visible') return;
      saving = true;
      try {
        const result = await fetch('/api/support/live?store=' + encodeURIComponent(scope), {
          method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ ticketId, messageId }), signal: controller.signal,
        });
        if (result.ok && !controller.signal.aborted) {
          marked = true;
          window.dispatchEvent(new Event('support:activity'));
        }
      } catch {
        // Retry when the thread or window next becomes active.
      } finally {
        saving = false;
      }
    }
    void mark();
    document.addEventListener('visibilitychange', mark);
    return () => {
      controller.abort();
      document.removeEventListener('visibilitychange', mark);
    };
  }, [messageId, scope, ticketId]);
}
