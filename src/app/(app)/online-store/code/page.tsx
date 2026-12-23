import Link from 'next/link';
import { ActionForm } from '@/components/action-form';
import { saveThemeCode } from '@/app/actions';
import { Card, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

interface ThemeCode {
  items: { path: string; draft: string; published: string | null; changed: boolean }[];
}

export default async function ThemeCodePage() {
  const { store } = await getContext();
  const result = await api<ThemeCode>(`/stores/${store.id}/theme-code`);
  if (!result.ok) return <ErrorState message={describeApiError(result.status, result.error)} />;
  return <div className="mx-auto max-w-6xl">
    <PageHeader title="Edit theme code" description="Edit this store’s Liquid templates and CSS. Your changes stay in draft until published."
      actions={<Link href="/online-store" className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">Back to themes</Link>} />
    <div className="mb-5 rounded-xl border border-brand-100 bg-brand-50 p-4 text-sm text-brand-900">
      Templates use Liquid. Use <code>{'{{ product.title | escape }}'}</code> to print escaped values and <code>{'{% for product in products %}'}</code> to loop through storefront products.
    </div>
    <div className="space-y-5">
      {result.data.items.map((file) => <Card key={file.path}>
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <div><h2 className="font-mono text-sm font-semibold">{file.path}</h2>
            <p className="mt-1 text-xs text-gray-500">{file.published === null ? 'Not published yet' : file.changed ? 'Draft differs from published code' : 'Published and up to date'}</p></div>
          {file.changed && <span className="rounded-full bg-amber-100 px-2.5 py-1 text-xs font-medium text-amber-900">Draft changes</span>}
        </div>
        <ActionForm action={saveThemeCode} submitLabel="Save file" resetOnSuccess={false}>
          <input type="hidden" name="path" value={file.path} />
          <label className="sr-only" htmlFor={`theme-file-${file.path}`}>Code for {file.path}</label>
          <textarea id={`theme-file-${file.path}`} name="content" defaultValue={file.draft} maxLength={100_000} spellCheck={false}
            className="min-h-72 w-full resize-y rounded-lg border border-gray-800 bg-[#17191d] p-4 font-mono text-xs leading-6 text-gray-100 focus:border-brand-400 focus:outline-none" />
        </ActionForm>
      </Card>)}
    </div>
  </div>;
}
