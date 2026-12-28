import Link from 'next/link';
import { CalendarClock, Megaphone, Plus } from 'lucide-react';
import { api } from '@/lib/api';
import { ErrorState } from '@/components/ui/ui';
import { deleteAnnouncement, toggleAnnouncement } from '@/app/admin/actions';
import { AnnouncementComposer, type AnnouncementRecord, type AnnouncementTargets } from './announcement-composer';

const filters = ['All', 'Live', 'Scheduled', 'Draft', 'Expired'];

function status(item: AnnouncementRecord, now: number) {
  if (!item.active) return 'Draft';
  if (item.expires_at && new Date(item.expires_at).getTime() <= now) return 'Expired';
  return new Date(item.starts_at).getTime() > now ? 'Scheduled' : 'Live';
}

export default async function AnnouncementsPage({ searchParams }: { searchParams: Promise<{ saved?: string; error?: string; edit?: string; create?: string; status?: string }> }) {
  const query = await searchParams;
  const result = await api<{ announcements: AnnouncementRecord[] }>('/platform/announcements');
  if (!result.ok) return <ErrorState message="Announcements could not be loaded."/>;
  const editing = result.data.announcements.find(item => item.id === query.edit);
  const composer = Boolean(editing || query.create);
  const targetResult = composer ? await api<AnnouncementTargets>('/platform/announcement-targets') : null;
  const filter = filters.find(value => value.toLowerCase() === query.status) ?? 'All';
  const now = Date.now(); // eslint-disable-line react-hooks/purity -- Status is calculated on each request.
  const rows = result.data.announcements.filter(item => filter === 'All' || status(item, now) === filter);
  return <div className="mx-auto max-w-7xl space-y-5">
    {composer && <Link className="text-sm font-medium text-brand-700 hover:underline" href="/admin/announcements">Back to announcements</Link>}
    <header className="flex flex-wrap items-center justify-between gap-3">
      <div><h1 className="text-2xl font-bold tracking-tight text-stone-950 sm:text-3xl">{editing ? 'Edit announcement' : composer ? 'Create announcement' : 'Announcements'}</h1>
        <p className="mt-1 text-sm text-stone-600">Publish a live bar, a pop-up, or both in merchant dashboards.</p></div>
      {!composer && <Link href="/admin/announcements?create=1" className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-brand-foreground"><Plus size={16}/>Create announcement</Link>}
    </header>
    {query.saved && <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800">Announcement changes saved.</p>}
    {query.error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-800">Could not save the announcement. Check the audience, dates, and links. ({query.error})</p>}
    {composer ? <AnnouncementComposer key={editing?.id ?? 'new'} item={editing} targets={targetResult?.ok ? targetResult.data : null}/> : <section className="overflow-hidden rounded-xl border border-stone-200 bg-white shadow-sm">
      <nav aria-label="Filter announcements" className="flex gap-1 overflow-auto border-b border-stone-200 p-2">{filters.map(value => <Link key={value} href={'/admin/announcements?status=' + value.toLowerCase()} aria-current={filter === value ? 'page' : undefined}
        className="shrink-0 rounded-md px-3 py-2 text-sm font-medium hover:bg-stone-50 aria-[current=page]:bg-brand-50 aria-[current=page]:text-brand-700">{value}</Link>)}</nav>
      {rows.length ? <div className="overflow-x-auto"><table className="w-full min-w-[680px] text-left text-sm">
        <thead className="bg-stone-50 text-xs text-stone-600"><tr>{['Announcement', 'Delivery', 'Status', 'Starts (Jamaica)', 'Actions'].map(label => <th key={label} scope="col" className="px-4 py-3 font-semibold">{label}</th>)}</tr></thead>
        <tbody className="divide-y divide-stone-100">{rows.map(item => {
          const state = status(item, now);
          const placement = item.presentation?.placement ?? 'bar';
          return <tr key={item.id}>
            <td className="px-4 py-3"><Link href={'/admin/announcements?edit=' + item.id} className="font-semibold text-brand-700 hover:underline">{item.title}</Link><p className="mt-1 max-w-64 truncate text-xs text-stone-500">{item.message}</p></td>
            <td className="px-4 py-3">{placement === 'both' ? 'Bar and pop-up' : placement === 'popup' ? 'Pop-up' : 'Bar'}<p className="mt-1 text-xs capitalize text-stone-500">{item.audience.replaceAll('_', ' ')}</p></td>
            <td className="px-4 py-3"><span className={state === 'Live' ? 'rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800' : 'rounded-full bg-stone-100 px-2.5 py-1 text-xs font-semibold text-stone-700'}>{state}</span></td>
            <td className="px-4 py-3"><span className="flex items-center gap-1.5 whitespace-nowrap text-xs text-stone-600"><CalendarClock size={14}/>{new Intl.DateTimeFormat('en-JM', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'America/Jamaica' }).format(new Date(item.starts_at))}</span></td>
            <td className="px-4 py-3">
              <form action={toggleAnnouncement}><input type="hidden" name="id" value={item.id}/><input type="hidden" name="active" value={String(!item.active)}/><button className="text-xs font-semibold text-brand-700 hover:underline">{item.active ? 'Deactivate' : 'Activate'}</button></form>
              <details className="mt-1 text-xs"><summary className="cursor-pointer text-stone-600">Delete</summary><form action={deleteAnnouncement} className="mt-1 space-y-1"><input type="hidden" name="id" value={item.id}/><label className="flex items-center gap-1"><input required type="checkbox" name="confirm" value="yes"/>Confirm deletion</label><button className="font-semibold text-rose-800">Delete announcement</button></form></details>
            </td>
          </tr>;
        })}</tbody>
      </table></div> : <div className="grid justify-items-center gap-2 px-4 py-14 text-center"><Megaphone className="text-brand-700" size={24}/><p className="font-semibold">No {filter === 'All' ? '' : filter.toLowerCase() + ' '}announcements</p><Link className="text-sm text-brand-700 underline" href="/admin/announcements?create=1">Create announcement</Link></div>}
    </section>}
  </div>;
}
