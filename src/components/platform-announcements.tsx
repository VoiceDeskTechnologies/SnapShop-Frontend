import { X } from 'lucide-react';
import { dismissPlatformAnnouncement } from '@/app/admin/actions';
import { api } from '@/lib/api';

export async function PlatformAnnouncements({ storeId }: { storeId: string }) {
  const result = await api<{ announcements: { id: string; title: string; message: string; kind: string; dismissible: boolean }[] }>(`/stores/${storeId}/platform-announcements`);
  if (!result.ok || result.data.announcements.length === 0) return null;
  const colors: Record<string,string> = { info: 'border-sky-200 bg-sky-50 text-sky-950', success: 'border-emerald-200 bg-emerald-50 text-emerald-950', warning: 'border-amber-200 bg-amber-50 text-amber-950', critical: 'border-rose-200 bg-rose-50 text-rose-950' };
  return <div className="mb-5 space-y-2">{result.data.announcements.map((item) => <section key={item.id} className={`flex items-start gap-3 rounded-xl border px-4 py-3 ${colors[item.kind] ?? colors.info}`}><div className="min-w-0 flex-1"><h2 className="text-sm font-semibold">{item.title}</h2><p className="mt-1 whitespace-pre-wrap text-sm leading-5">{item.message}</p></div>{item.dismissible && <form action={dismissPlatformAnnouncement}><input type="hidden" name="storeId" value={storeId}/><input type="hidden" name="announcementId" value={item.id}/><button aria-label={`Dismiss ${item.title}`} className="rounded-lg p-1 opacity-70 hover:bg-white/70 hover:opacity-100"><X className="size-4"/></button></form>}</section>)}</div>;
}
