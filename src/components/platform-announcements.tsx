import { api } from '@/lib/api';
import { MerchantAnnouncementFeed } from '@/components/merchant-announcement-feed';
import type { PlatformAnnouncement } from '@/lib/platform-presentation';

export async function PlatformAnnouncements({ storeId }: { storeId: string }) {
  const result = await api<{ announcements: PlatformAnnouncement[] }>(`/stores/${encodeURIComponent(storeId)}/platform-announcements`);
  return <MerchantAnnouncementFeed key={storeId} storeId={storeId} initialItems={result.ok ? result.data.announcements : []}/>;
}
