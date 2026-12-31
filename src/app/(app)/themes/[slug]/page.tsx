import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { DemoViewer } from '@/components/theme-demo/demo-viewer';
import { formatMoney } from '@/lib/format';
import { publicApi } from '@/lib/public-api';
import { ActionForm } from '@/components/action-form';
import { saveStorefrontDesign } from '@/app/actions';
import { getContext } from '@/lib/session';
import { api } from '@/lib/api';
import { getThemeManifest } from '@/lib/theme-registry';
import { ThemeReviewPanel } from '@/components/themes/theme-review-panel';

interface ThemeDetails {
  theme: { id: string; name: string; description: string; price_cents: number; currency: string; design_style: string | null; developer: string; version: string | null; updated_at: string; status: 'preview' | 'published'; preview_image: string | null; demo_path: string | null };
  categories: { slug: string; name: string }[];
  features: { slug: string; name: string }[];
}
interface ThemeReviews { average:number; count:number; reviews:{id:string;rating:number;title:string;body:string;updated_at:string;store_name:string}[] }

export default async function ThemeDetailsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const manifest = getThemeManifest(slug);
  if (!manifest) notFound();
  const context = await getContext();
  const result = await publicApi<ThemeDetails>(`/public/themes/${encodeURIComponent(slug)}`);
  const fallback: ThemeDetails = {
    theme: {
      id: manifest.id,
      name: manifest.name,
      description: manifest.description,
      price_cents: manifest.priceUsd * 100,
      currency: 'USD',
      design_style: manifest.category,
      developer: 'KwikPages',
      version: manifest.version,
      updated_at: '2026-12-22T00:00:00.000Z',
      status: 'published',
      preview_image: '/theme-assets/pretty-n-pink/photo-1539109136881-3be0616acf4b.jpg',
      demo_path: `/theme-demos/${manifest.id}`,
    },
    categories: [{ slug: 'fashion-clothing', name: manifest.category }],
    features: manifest.features.map((name) => ({ slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''), name })),
  };
  const { theme, categories, features } = result.ok ? result.data : fallback;
  const [purchases,installations,reviewsResult] = await Promise.all([
    api<{items:{id:string;slug:string}[]}>(`/stores/${encodeURIComponent(context.store.id)}/theme-purchases`),
    api<{items:{slug:string}[]}>(`/stores/${encodeURIComponent(context.store.id)}/theme-installations`),
    publicApi<ThemeReviews>(`/public/themes/${encodeURIComponent(slug)}/reviews`),
  ]);
  const purchased = purchases.ok && purchases.data.items.some((item) => item.id === theme.id);
  const installed = installations.ok && installations.data.items.some((item)=>item.slug===slug);
  const complimentary = theme.price_cents === 0;
  const installable = complimentary || purchased;
  return <div className="mx-auto max-w-4xl">
    <Link href="/themes" className="text-sm text-brand-700 underline">Back to theme catalogue</Link>
    <article className="mt-5 rounded-xl border border-gray-200 bg-white p-6 md:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div><p className="text-sm text-gray-500">By {theme.developer}</p><h1 className="mt-1 break-words text-3xl font-semibold">{theme.name}</h1></div>
        <p className="rounded-full bg-brand-50 px-3 py-1 text-sm font-medium text-brand-700">{theme.price_cents === 0 ? 'Free' : formatMoney(theme.price_cents, theme.currency)}</p>
      </div>
      <p className="mt-5 whitespace-pre-wrap break-words text-gray-700">{theme.description}</p>
      {theme.status === 'preview' && !installable && <p className="mt-3 text-sm font-medium text-amber-800">Demo preview · Not installable</p>}
      {theme.preview_image && <Image src={theme.preview_image} alt={`${theme.name} storefront preview`} width={1200} height={750} sizes="(max-width: 768px) 100vw, 896px" loading="eager" className="mt-6 w-full rounded-lg border border-gray-200" />}
      <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
        <div><dt className="font-medium">Industries</dt><dd className="mt-1 text-gray-600">{categories.map((category) => category.name).join(', ') || 'Not specified'}</dd></div>
        <div><dt className="font-medium">Design style</dt><dd className="mt-1 text-gray-600">{theme.design_style ?? 'Not specified'}</dd></div>
        <div><dt className="font-medium">Version</dt><dd className="mt-1 text-gray-600">{theme.version ?? 'Not specified'}</dd></div>
      </dl>
      <h2 className="mt-8 font-semibold">{installable ? 'Theme features' : 'Features'}</h2>
      {installable && <p className="mt-2 text-sm text-gray-600">Your installed storefront uses your live product catalog, editable theme sections, uploaded store images and the shared KwikPages cart and checkout.</p>}
      {features.length === 0 ? <p className="mt-2 text-sm text-gray-500">No features listed.</p>
        : <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-gray-700">{features.map((feature) => <li key={feature.slug}>{feature.name}</li>)}</ul>}
      {installable ? <div className="mt-8 rounded-lg bg-gray-50 p-4">
        <p className="mb-4 text-sm text-gray-700">{purchased ? `${theme.name} is purchased for this store.` : complimentary ? `${theme.name} is free to install.` : `${theme.name} is ready to install.`} Saving a design does not change your published storefront until you publish it.</p>
        <ActionForm action={saveStorefrontDesign} submitLabel="Install to storefront draft" resetOnSuccess={false}>
          <input type="hidden" name="design" value="fashion-snapshop:bold-streetwear" />
        </ActionForm>
        <Link href="/online-store" className="mt-4 inline-block text-sm text-brand-700 underline">Go to Online Store to publish</Link>
      </div> : theme.price_cents > 0 ? <div className="mt-8 rounded-lg bg-[#fff5f1] p-4"><p className="font-semibold">Purchase this theme for {formatMoney(theme.price_cents, theme.currency)}</p><p className="mt-2 text-sm text-gray-600">One-time payment to KwikPages. This store can install the theme after PayPal confirms payment.</p><Link href={`/platform-checkout?purpose=theme&id=${encodeURIComponent(theme.id)}`} className="mt-4 inline-flex rounded-lg bg-brand-500 px-5 py-3 text-sm font-semibold text-white">Buy theme</Link></div> : <p className="mt-8 rounded-lg bg-amber-50 p-4 text-sm text-amber-900">This theme is not available for installation yet.</p>}
    </article>
    <section className="mt-8" aria-labelledby="theme-sections-title"><div className="flex flex-wrap items-end justify-between gap-3"><div><p className="text-xs font-semibold uppercase tracking-[.16em] text-brand-700">Inside this theme</p><h2 id="theme-sections-title" className="mt-1 text-2xl font-semibold">Explore the sections</h2><p className="mt-1 text-sm text-gray-600">Preview the storefront pages and sections, then try the full live demo.</p></div><Link href={theme.demo_path ?? `/theme-demos/${slug}`} className="rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-800 hover:bg-gray-50">Open full live preview</Link></div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{[
        ['Homepage hero', '/theme-assets/pretty-n-pink/photo-1539109136881-3be0616acf4b.jpg', 'Campaign hero, announcement bar, and navigation'],
        ['Shop all products', '/theme-assets/pretty-n-pink/photo-1529139574466-a303027c1d8b.jpg', 'Collection filters, product cards, quick view, and quick add'],
        ['Product details', '/theme-assets/pretty-n-pink/photo-1483985988355-763728e1935b.jpg', 'Product gallery, variants, quantity, and purchase actions'],
        ['Editorial sections', '/theme-assets/pretty-n-pink/photo-1566174053879-31528523f8ae.jpg', 'Campaign imagery, featured products, and editorial content'],
        ['Mobile storefront', '/theme-assets/pretty-n-pink/photo-1541099649105-f69ad21f3246.jpg', 'Responsive shopping layouts with mobile navigation'],
        ['Cart and checkout', '/theme-assets/pretty-n-pink/photo-1548036328-c9fa89d128fa.jpg', 'Bag, shipping, payment, and order confirmation flow'],
      ].map(([label, image, description]) => <article key={label} className="overflow-hidden rounded-xl border border-gray-200 bg-white"><div className="relative aspect-[1.55] overflow-hidden bg-[#f4e9e5]"><Image src={image!} alt={`${theme.name} ${label} section preview`} fill sizes="(max-width: 700px) 100vw, 33vw" className="object-cover"/><span className="absolute bottom-2 left-2 rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-semibold">{label}</span></div><p className="px-3 py-2.5 text-xs leading-5 text-gray-600">{description}</p></article>)}</div>
    </section>
    <section className="mt-8 grid gap-4 rounded-2xl border border-gray-200 bg-white p-5 md:grid-cols-[1fr_auto] md:p-6"><div><p className="text-xs font-semibold uppercase tracking-[.16em] text-brand-700">Theme details</p><h2 className="mt-1 text-xl font-semibold">About {theme.name}</h2><p className="mt-2 max-w-3xl text-sm leading-6 text-gray-600">{theme.description}</p><dl className="mt-4 grid gap-3 text-xs sm:grid-cols-3"><div><dt className="text-gray-500">Version</dt><dd className="mt-1 font-semibold">{theme.version ?? 'Not specified'}</dd></div><div><dt className="text-gray-500">Last updated</dt><dd className="mt-1 font-semibold">{new Date(theme.updated_at).toLocaleDateString('en', { dateStyle: 'medium' })}</dd></div><div><dt className="text-gray-500">Built for</dt><dd className="mt-1 font-semibold">Shared KwikPages theme engine</dd></div></dl></div><div className="flex flex-wrap items-start gap-2 md:flex-col"><Link href="/help?q=themes" className="rounded-lg border border-gray-200 px-3 py-2 text-xs font-semibold hover:bg-gray-50">Theme documentation</Link><Link href="/online-store/editor" className="rounded-lg bg-brand-500 px-3 py-2 text-xs font-semibold text-brand-foreground hover:bg-brand-hover">Customize in editor</Link></div></section>
    <ThemeReviewPanel slug={slug} average={reviewsResult.ok?reviewsResult.data.average:0} count={reviewsResult.ok?reviewsResult.data.count:0} reviews={reviewsResult.ok?reviewsResult.data.reviews:[]} canReview={purchased||installed}/>
    {theme.demo_path && <section className="mt-8"><div className="mb-3"><h2 className="text-2xl font-semibold">Live theme preview</h2><p className="mt-1 text-sm text-gray-600">Try the storefront, product pages, cart, and checkout before installing.</p></div><DemoViewer name={theme.name} path={theme.demo_path} /></section>}
  </div>;
}
