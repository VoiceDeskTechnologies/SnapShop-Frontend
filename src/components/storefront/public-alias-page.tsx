import { PolicyCopy } from '@/components/storefront/policy-copy';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { loadPublicStore, PublicNativePage } from './public-store-shell';
import { storefrontInfoPages } from '@/lib/storefront-info';

export async function PublicAliasPage({ slug, handle, kind }: { slug: string; handle: string; kind: 'page' | 'policy' }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const path = kind === 'policy' ? 'policies' : 'pages';
  const base = `/shop/${encodeURIComponent(slug)}`;
  const [response, store] = await Promise.all([
    fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}/${path}/${encodeURIComponent(handle)}`, { cache: 'no-store' }),
    loadPublicStore(slug),
  ]);
  if (!response.ok && response.status !== 404) throw new Error('Unable to load this store page');
  const page: { title: string; body: string } | null = response.ok ? await response.json() : null;
  if (page && kind === 'page') redirect(base + '/pages/' + encodeURIComponent(handle));
  const alias = Object.entries(storefrontInfoPages).find(([, item]) => item.handle === handle)?.[0] ?? '/about';
  const title = page?.title ?? Object.values(storefrontInfoPages).find(item => item.handle === handle)?.title ?? store.name;
  const body = page?.body || (handle === 'about' ? store.theme.description : '');
  const showContact = Boolean(store.contact?.email || store.contact?.phone || store.contact?.address);
  return <PublicNativePage slug={slug} store={store} path={alias} title={title}><main className="min-h-[62dvh] bg-white">
    <article className="mx-auto max-w-4xl px-6 py-12 sm:py-16">
      <Link href={base} className="text-sm text-stone-600 underline underline-offset-4">{store.name}</Link>
      <h1 className="mt-3 break-words text-4xl font-semibold tracking-tight sm:text-5xl">{title}</h1>
      {body ? <PolicyCopy body={body} className="mt-6 text-sm leading-7 text-stone-700"/>
        : !(handle === 'contact-information' && showContact) && <p className="mt-6 text-sm leading-7 text-stone-700">{store.name} hasn’t published details for this page yet.</p>}
      {showContact && <section className="mt-8 max-w-xl rounded-2xl border border-stone-200 p-5">
        <h2 className="font-semibold">Contact {store.name}</h2>
        <div className="mt-3 grid gap-2 text-sm text-stone-700">
          {store.contact?.email && <a href={`mailto:${store.contact.email}`} className="break-words underline">{store.contact.email}</a>}
          {store.contact?.phone && <a href={`tel:${store.contact.phone}`} className="underline">{store.contact.phone}</a>}
          {store.contact?.address && <address className="whitespace-pre-wrap not-italic">{store.contact.address}</address>}
        </div>
      </section>}
      <nav aria-label="Store links" className="mt-8 flex flex-wrap gap-4 text-sm font-medium underline underline-offset-4">
        <Link href={base + '/products'}>Browse products</Link>
        {handle !== 'contact-information' && showContact && <Link href={base + '/contact'}>Contact the store</Link>}
      </nav>
    </article>
  </main></PublicNativePage>;
}
