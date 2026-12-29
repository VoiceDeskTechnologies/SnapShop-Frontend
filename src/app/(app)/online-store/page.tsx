import Link from 'next/link';
import { Code2, Eye, ExternalLink, LayoutTemplate, Pencil, Plus } from 'lucide-react';
import { publishStorefront, saveStorefrontDesign } from '@/app/actions';
import { ActionForm } from '@/components/action-form';
import { Badge, Card, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';
import { getStorefrontUrl } from '@/lib/storefront-url';
import type { StorefrontDesign } from '@/lib/hyperion';
import { getThemeManifest } from '@/lib/theme-registry';
import { ThemeUpdateButton } from '@/components/themes/theme-update-button';

interface StorefrontState {
  draft: { design?: StorefrontDesign };
  published: { design?: StorefrontDesign } | null;
  published_at: string | null;
}
interface CodeState { items: { path: string; draft: string; published: string | null; changed: boolean }[] }
interface Installations { items: { slug: string; name: string; theme_version: string; available_version:string|null; update_available:boolean; installed_at: string }[] }

function themeName(design?: StorefrontDesign) {
  if (design?.theme === 'fashion-snapshop') return `Pretty N’ Pink · ${design.layout.replace('-', ' ')}`;
  return getThemeManifest('fashion-snapshop')?.name ?? 'Pretty N’ Pink';
}

function themeSlug(design?: StorefrontDesign) {
  void design;
  return 'fashion-snapshop';
}

export default async function OnlineStorePage() {
  const ctx = await getContext();
  const [storefront, code, installations] = await Promise.all([
    api<StorefrontState>(`/stores/${ctx.store.id}/storefront`),
    api<CodeState>(`/stores/${ctx.store.id}/theme-code`),
    api<Installations>(`/stores/${ctx.store.id}/theme-installations`),
  ]);
  if (!storefront.ok) return <ErrorState message={describeApiError(storefront.status, storefront.error)} />;

  const activeTheme = storefront.data.published?.design;
  const draftTheme = storefront.data.draft.design;
  const codeHasDraft = code.ok && code.data.items.some((file) => file.changed);
  const hasDraft = !storefront.data.published_at ||
    JSON.stringify(storefront.data.draft) !== JSON.stringify(storefront.data.published) || codeHasDraft;
  const storefrontUrl = getStorefrontUrl(ctx.store.slug);

  return <div className="mx-auto max-w-6xl">
    <PageHeader title="Online Store" description="Manage your storefront themes and the look of your website."
      actions={storefront.data.published_at ? <a href={storefrontUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">
        <Eye className="size-4" aria-hidden="true" /> View store <ExternalLink className="size-3.5" aria-hidden="true" />
      </a> : <Link href="/online-store/editor" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50"><Eye className="size-4" aria-hidden="true"/>Preview draft</Link>} />

    <nav aria-label="Online store sections" className="mb-6 flex flex-wrap gap-2 border-b border-gray-200 pb-3">
      <Link href="/online-store" aria-current="page" className="rounded-lg bg-brand-50 px-3 py-2 text-sm font-medium text-brand-700">Themes</Link>
      <Link href="/content" className="rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100">Pages</Link>
      <Link href="/online-store/navigation" className="rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100">Navigation & Menus</Link>
      <Link href="/settings/domains" className="rounded-lg px-3 py-2 text-sm text-gray-600 hover:bg-gray-100">Domains</Link>
    </nav>

    <section aria-labelledby="current-theme-heading">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div><h2 id="current-theme-heading" className="text-lg font-semibold">Current theme</h2>
          <p className="mt-1 text-sm text-gray-500">The theme customers see on your published storefront.</p></div>
        {storefront.data.published_at && <Badge value="published" />}
      </div>
      <Card className="overflow-hidden p-0">
        <div className="grid lg:grid-cols-[1.2fr_1fr]">
          <div className="min-h-56 bg-gray-100">
            {storefront.data.published_at
              ? <iframe title={`${ctx.store.name} current published theme`} src={`/shop/${encodeURIComponent(ctx.store.slug)}`} className="h-64 w-full bg-white" />
              : <div className="grid h-64 place-items-center p-8 text-center text-sm text-gray-500">Publish your first theme to see a storefront preview here.</div>}
          </div>
          <div className="flex flex-col justify-center p-6 md:p-8">
            <div className="flex items-start justify-between gap-4">
              <div><p className="text-xs font-semibold uppercase tracking-wide text-gray-500">Live theme</p>
                <h3 className="mt-2 text-xl font-semibold">{storefront.data.published_at ? themeName(activeTheme) : 'No published theme yet'}</h3>
                {storefront.data.published_at && <p className="mt-2 text-sm text-gray-500">Published {new Date(storefront.data.published_at).toLocaleDateString()}</p>}
              </div>
              <LayoutTemplate className="size-6 shrink-0 text-gray-400" aria-hidden="true" />
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              <Link href="/online-store/editor" className="inline-flex items-center gap-2 rounded-lg bg-brand-500 px-3.5 py-2 text-sm font-medium text-brand-foreground hover:bg-brand-hover">
                <Pencil className="size-4" aria-hidden="true" /> Edit theme
              </Link>
              <Link href="/online-store/code" className="inline-flex items-center gap-2 rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">
                <Code2 className="size-4" aria-hidden="true" /> Edit code
              </Link>
            </div>
          </div>
        </div>
      </Card>
    </section>

    <section aria-labelledby="draft-theme-heading" className="mt-8">
      <div className="mb-3"><h2 id="draft-theme-heading" className="text-lg font-semibold">Draft theme</h2>
        <p className="mt-1 text-sm text-gray-500">Saved edits stay in your draft until you publish them.</p></div>
      {hasDraft ? <Card className="flex flex-wrap items-center justify-between gap-5">
        <div className="min-w-0"><div className="flex items-center gap-2"><h3 className="font-semibold">{themeName(draftTheme)}</h3><Badge value="draft" /></div>
          <p className="mt-1 text-sm text-gray-500">{storefront.data.published_at ? 'Changes are waiting to be published.' : 'Finish setting up your first storefront theme.'}</p>
          {codeHasDraft && <p className="mt-1 text-xs text-gray-500">Includes unpublished Liquid code changes.</p>}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Link href="/online-store/editor" className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">Continue editing</Link>
          <ActionForm action={publishStorefront} submitLabel="Publish draft" resetOnSuccess={false}>{null}</ActionForm>
        </div>
      </Card> : <Card className="flex flex-wrap items-center justify-between gap-4">
        <div><h3 className="font-medium">No draft changes</h3><p className="mt-1 text-sm text-gray-500">Your draft matches the published storefront.</p></div>
        <Link href="/online-store/editor" className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">Edit current theme</Link>
      </Card>}
    </section>

    <section aria-labelledby="theme-library-heading" className="mt-8">
      <div className="mb-3 flex flex-wrap items-end justify-between gap-3">
        <div><h2 id="theme-library-heading" className="text-lg font-semibold">Theme library</h2>
          <p className="mt-1 text-sm text-gray-500">Themes installed for this store are ready to customize.</p></div>
        <Link href="/themes" className="inline-flex items-center gap-2 text-sm font-medium text-brand-700 hover:underline"><Plus className="size-4" aria-hidden="true" /> Browse themes</Link>
      </div>
      {!installations.ok ? <ErrorState message={describeApiError(installations.status, installations.error)} /> : installations.data.items.length === 0
        ? <Card><p className="text-sm text-gray-600">No additional themes installed yet. Browse the Theme Store to explore designs.</p></Card>
        : <div className="grid gap-4 sm:grid-cols-2">{installations.data.items.map((theme) => <Card key={theme.slug} className="flex flex-wrap items-center justify-between gap-4">
          <div><div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold">{theme.name}</h3>
            {theme.slug === themeSlug(activeTheme) && <Badge value="published" />}
            {theme.slug === themeSlug(draftTheme) && <Badge value="draft" />}
          </div><p className="mt-1 text-xs text-gray-500">Version {theme.theme_version} · Installed {new Date(theme.installed_at).toLocaleDateString()}</p></div>
          {theme.update_available&&theme.available_version?<ThemeUpdateButton slug={theme.slug} version={theme.available_version}/>:theme.slug === themeSlug(draftTheme)
            ? <Link href="/online-store/editor" className="rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm font-medium text-gray-800 hover:bg-gray-50">Customize</Link>
            : <ActionForm action={saveStorefrontDesign} submitLabel="Use as draft" resetOnSuccess={false}>
              <input type="hidden" name="design" value={theme.slug} />
            </ActionForm>}
        </Card>)}</div>}
    </section>
  </div>;
}
