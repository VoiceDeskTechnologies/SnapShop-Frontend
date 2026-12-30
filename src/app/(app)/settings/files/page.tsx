import { FileImage, Video } from 'lucide-react';
import Link from 'next/link';
import { CopyFileLink } from '@/components/settings/copy-file-link';
import { SettingRow, SettingSection, SettingsNotice } from '@/components/settings/setting-section';
import { ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';
import { getStorefrontUrl } from '@/lib/storefront-url';

interface FileItem { id: string; name: string; alt: string | null; url: string }

export default async function FilesPage({ searchParams }: { searchParams: Promise<{ q?: string; type?: string }> }) {
  const [{ store }, query] = await Promise.all([getContext(), searchParams]);
  const type = query.type === 'video' ? 'video' : 'image';
  const q = typeof query.q === 'string' ? query.q.trim().slice(0, 120) : '';
  const base = `/stores/${store.id}`;
  const [assets, storefront, products] = await Promise.all([
    api<{ items: FileItem[] }>(base + '/storefront/media?' + new URLSearchParams({ mediaType: type, query: q })),
    api<{ published: unknown }>(base + '/storefront'),
    type === 'image' ? api<{ items: { id: string; title: string; image_id: string | null }[] }>(base + '/products?' + new URLSearchParams({limit: '100', q})) : null,
  ]);
  if (!assets.ok) return <ErrorState message={describeApiError(assets.status, assets.error)}/>;
  const published = storefront.ok ? JSON.stringify(storefront.data.published ?? {}) : '';
  return <div className="space-y-4">
    <PageHeader title="Files" description="Find uploaded media used by your storefront."
      actions={<Link href="/online-store/editor" className="rounded-xl bg-[#f7dbc9] px-3.5 py-2.5 text-sm font-semibold text-[#633621]">Open theme editor</Link>}/>
    <SettingSection title="Storefront media">
      <form className="flex flex-wrap items-end gap-3 border-b border-stone-100 p-4">
        <label className="min-w-0 flex-1 text-sm font-medium">Search file names<input type="search" name="q" defaultValue={q} className="mt-1 block w-full rounded-lg border border-stone-300 p-2"/></label>
        <label className="text-sm font-medium">Type<select name="type" defaultValue={type} className="mt-1 block rounded-lg border border-stone-300 bg-white p-2"><option value="image">Images</option><option value="video">Videos</option></select></label>
        <button className="rounded-lg border border-stone-300 px-3 py-2 text-sm font-semibold">Search</button>
      </form>
      <div className="divide-y divide-stone-100">{assets.data.items.map(item => {
        const isPublished = published.includes(item.id);
        return <SettingRow key={item.id} icon={type === 'video' ? Video : FileImage} title={item.name} href={item.url}
          description={[isPublished ? 'Published' : 'Workspace only', item.alt].filter(Boolean).join(' · ')}
          status={isPublished ? <span className="text-xs font-medium text-stone-600">Public</span> : undefined}/>;
      })}</div>
      {!assets.data.items.length && <p className="p-5 text-sm text-stone-600">No matching storefront media.</p>}
    </SettingSection>
    {assets.data.items.some(item => published.includes(item.id)) && <SettingSection title="Public links">
      <div className="divide-y divide-stone-100">{assets.data.items.filter(item => published.includes(item.id)).map(item =>
        <SettingRow key={item.id} icon={FileImage} title={item.name} status={<CopyFileLink url={getStorefrontUrl(store.slug, '/media/' + item.id)}/>}/>)}</div>
    </SettingSection>}
    {products?.ok && products.data.items.some(item => item.image_id) && <SettingSection title="Product images">
      <div className="divide-y divide-stone-100">{products.data.items.filter(item => item.image_id).map(item =>
        <SettingRow key={item.id} icon={FileImage} title={item.title} href={'/products/' + item.id}/>)}</div>
    </SettingSection>}
    <SettingsNotice>Upload storefront media in the theme editor. Product media is managed from its <Link className="underline" href="/products">product record</Link>.</SettingsNotice>
  </div>;
}
