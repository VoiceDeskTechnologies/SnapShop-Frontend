'use client';

import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { dismissPlatformAnnouncement, readLivePlatformAnnouncements } from '@/app/admin/actions';
import { AnnouncementDialog, AnnouncementStrip } from '@/components/platform-announcement-visuals';
import type { PlatformAnnouncement } from '@/lib/platform-presentation';

export function MerchantAnnouncementFeed({ storeId, initialItems }: { storeId: string; initialItems: PlatformAnnouncement[] }) {
  const [response, setResponse] = useState<{ initial: PlatformAnnouncement[]; items: PlatformAnnouncement[] }>();
  const [closed, setClosed] = useState<string[]>([]);
  const [dismissed, setDismissed] = useState<string[]>([]);
  const [error, setError] = useState('');
  const items = response?.initial === initialItems ? response.items : initialItems;

  useEffect(() => {
    let disposed = false;
    let fetching = false;
    async function refresh() {
      if (document.visibilityState !== 'visible' || fetching) return;
      fetching = true;
      try {
        const items = await readLivePlatformAnnouncements(storeId);
        if (!disposed && items) setResponse({ initial: initialItems, items });
      } catch { /* Keep the last successful response. */ }
      finally { fetching = false; }
    }
    const timer = window.setInterval(refresh, 60_000);
    document.addEventListener('visibilitychange', refresh);
    return () => {
      disposed = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', refresh);
    };
  }, [storeId, initialItems]);

  const visible = items.filter(item => !dismissed.includes(item.id));
  const popup = visible.find(item => item.presentation?.placement !== undefined && item.presentation.placement !== 'bar' && !closed.includes(item.id));
  async function dismiss(id: string) {
    const data = new FormData();
    data.set('storeId', storeId);
    data.set('announcementId', id);
    setDismissed(values => [...values, id]);
    setError('');
    try { await dismissPlatformAnnouncement(data); }
    catch {
      setDismissed(values => values.filter(value => value !== id));
      setError('Could not dismiss the announcement. Try again.');
    }
  }
  return <>
    {error && <p role="alert" className="mb-3 text-sm text-red-700">{error}</p>}
    {visible.some(item => item.presentation?.placement !== 'popup') && <div className="mb-5 grid gap-2">
      {visible.filter(item => item.presentation?.placement !== 'popup').map(item => <AnnouncementStrip key={item.id} item={item}
        controls={item.dismissible && <button type="button" aria-label={'Dismiss ' + item.title} onClick={() => void dismiss(item.id)}><X size={17}/></button>}/>)}
    </div>}
    {popup && <AnnouncementDialog key={popup.id} item={popup} close={() => setClosed(values => [...values, popup.id])}
      dismiss={popup.dismissible ? () => void dismiss(popup.id) : undefined}/>}
  </>;
}
