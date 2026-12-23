import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, Check, Trash2 } from 'lucide-react';
import { saveTheme } from '@/app/admin/actions';
import { Card, ErrorState, PageHeader } from '@/components/ui/ui';
import { api } from '@/lib/api';

type Themes={themes:{id:string;slug:string;name:string;description:string;price_cents:number;currency:string;status:string;version:string|null;developer:string;preview_image:string|null}[]};
export default async function ThemeManagementPage({params,searchParams}:{params:Promise<{themeId:string}>;searchParams:Promise<{saved?:string;error?:string}>}){
  const {themeId}=await params; const query=await searchParams; const result=await api<Themes>('/platform/themes');
  if(!result.ok)return <ErrorState message="Theme catalog could not be loaded."/>;
  const theme=result.data.themes.find((item)=>item.id===themeId); if(!theme)notFound();
  return <div className="mx-auto max-w-4xl"><Link href="/admin/themes" className="mb-4 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"><ArrowLeft className="size-4"/>Back to themes</Link><PageHeader title={theme.name} description={`Manage the ${theme.slug} catalog entry.`}/>
    {query.saved&&<div role="status" className="mb-4 flex items-center gap-2 rounded-lg bg-emerald-50 p-3 text-sm text-emerald-800"><Check className="size-4"/>Theme changes saved.</div>}
    {query.error&&<div role="alert" className="mb-4"><ErrorState message={query.error==='theme_is_installed'?'This theme is installed on merchant stores. Uninstall it from those stores before deleting it.':`Could not save theme (${query.error}).`}/></div>}
    <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_280px]"><Card><h2 className="font-semibold">Theme details</h2><form action={saveTheme} className="mt-4 space-y-4"><input type="hidden" name="id" value={theme.id}/><input type="hidden" name="returnTo" value={`/admin/themes/${theme.id}`}/>
      <label className="block text-sm font-medium">Theme name<input name="name" required maxLength={120} defaultValue={theme.name} className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2.5 font-normal"/></label>
      <label className="block text-sm font-medium">Description<textarea name="description" required maxLength={2000} rows={5} defaultValue={theme.description} className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2.5 font-normal"/></label>
      <div className="grid gap-4 sm:grid-cols-2"><label className="block text-sm font-medium">Price in cents<input name="priceCents" type="number" min="0" step="1" required defaultValue={theme.price_cents} className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2.5 font-normal"/></label><label className="block text-sm font-medium">Catalog status<select name="status" defaultValue={theme.status} className="mt-1 block w-full rounded-lg border border-gray-200 px-3 py-2.5 font-normal"><option value="planned">Draft</option><option value="preview">Preview</option><option value="published">Published</option></select></label></div>
      <div className="flex justify-end"><button className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-600">Save theme</button></div>
    </form></Card><div className="space-y-4"><Card><h2 className="font-semibold">Catalog status</h2><p className="mt-2 text-sm text-gray-600">{theme.status==='published'?'This theme is visible in the merchant catalog.':'This theme is not currently published.'}</p><p className="mt-3 text-xs text-gray-500">Developer: {theme.developer}<br/>Version: {theme.version ?? 'Not specified'}<br/>Currency: {theme.currency}</p></Card><Card className="border-rose-100"><h2 className="flex items-center gap-2 font-semibold text-rose-800"><Trash2 className="size-4"/>Delete theme</h2><p className="mt-2 text-sm text-gray-600">Deletion is blocked while any merchant store has this theme installed.</p><form action={saveTheme} className="mt-4 space-y-3"><input type="hidden" name="id" value={theme.id}/><input type="hidden" name="intent" value="delete"/><label className="flex items-start gap-2 text-xs text-gray-600"><input required type="checkbox" name="confirm" value="yes" className="mt-0.5"/>I understand the theme and its catalog assignments will be permanently removed.</label><button className="w-full rounded-lg border border-rose-200 px-3 py-2 text-sm font-semibold text-rose-700 hover:bg-rose-50">Delete theme</button></form></Card></div></div>
  </div>;
}
