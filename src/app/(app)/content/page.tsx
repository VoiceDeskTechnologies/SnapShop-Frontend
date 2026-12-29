import Link from 'next/link';
import { changeContentPage, saveContentPage } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { Card, ErrorState, Field, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

interface Page {
  id: string;
  handle: string;
  title: string;
  body: string;
  published_at: string | null;
}

export default async function ContentPage() {
  const { store } = await getContext();
  const [res, workspace] = await Promise.all([
    api<{ items: Page[] }>(`/stores/${store.id}/pages`),
    api<{ storefrontPublished: boolean }>(`/stores/${store.id}/workspace-summary`),
  ]);
  if (!res.ok) return <ErrorState message={describeApiError(res.status, res.error)} />;
  return <>
    <PageHeader title="Content" description="Create and publish plain-text pages for your storefront." />
    <p className="mb-5 text-sm text-gray-500">Pages appear on your storefront once both the page and storefront are published. Open a draft in the theme editor to preview its layout.</p>
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="space-y-4 lg:col-span-2">
        {res.data.items.length === 0 && <Card>No pages yet. Create your first page to get started.</Card>}
        {res.data.items.map((page) => <Card key={page.id}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-semibold">{page.title}</h2>
            <span className="text-sm text-gray-500">{page.published_at ? 'Published' : 'Draft'}</span>
          </div>
          <p className="mb-4 text-sm text-gray-500">
            URL: /shop/{store.slug}/pages/{page.handle}{' '}
            {page.published_at && workspace.ok && workspace.data.storefrontPublished
              ? <Link className="text-brand-600 underline" href={`/shop/${encodeURIComponent(store.slug)}/pages/${encodeURIComponent(page.handle)}`}>View page</Link>
              : <Link className="text-brand-600 underline" href={`/online-store/editor?preview=${encodeURIComponent('/pages/' + page.handle)}`}>Preview page</Link>}
          </p>
          <ActionForm action={saveContentPage} submitLabel="Save draft">
            <input type="hidden" name="pageId" value={page.id} />
            <Field label="Title" name="title" defaultValue={page.title} maxLength={120} required />
            <label className="block text-sm">Content<textarea name="body" defaultValue={page.body} maxLength={20000} rows={6} className="mt-1 block w-full rounded-lg border border-gray-300 p-2" /></label>
          </ActionForm>
          <div className="mt-4 flex flex-wrap gap-3">
            {(['publish', ...(page.published_at ? ['unpublish'] : []), 'delete'] as const).map((operation) =>
              <ActionForm key={operation} action={changeContentPage} confirmMessage={operation === 'delete' ? `Delete "${page.title}" and its published version? This cannot be undone.` : undefined} submitLabel={operation === 'publish' ? 'Publish saved draft' : operation === 'unpublish' ? 'Unpublish' : 'Delete page'}>
                <input type="hidden" name="pageId" value={page.id} />
                <input type="hidden" name="operation" value={operation} />
              </ActionForm>)}
          </div>
        </Card>)}
      </div>
      <Card>
        <h2 className="mb-4 font-semibold">New page</h2>
        <ActionForm action={saveContentPage} submitLabel="Create draft">
          <Field label="Title" name="title" maxLength={120} required />
          <Field label="URL handle" name="handle" maxLength={120} pattern="[a-z0-9]+(-[a-z0-9]+)*" placeholder="about-us" required />
          <label className="block text-sm">Content<textarea name="body" maxLength={20000} rows={6} className="mt-1 block w-full rounded-lg border border-gray-300 p-2" /></label>
        </ActionForm>
      </Card>
    </div>
  </>;
}
