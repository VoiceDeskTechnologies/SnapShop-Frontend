import { notFound } from 'next/navigation';
import { loadPublicStore, PublicStoreShell } from './public-store-shell';

export async function PublicAliasPage({ slug, handle, kind }: { slug: string; handle: string; kind: 'page' | 'policy' }) {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const path = kind === 'policy' ? 'policies' : 'pages';
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}/${path}/${encodeURIComponent(handle)}`, { cache: 'no-store' });
  if (response.status === 404) notFound(); if (!response.ok) throw new Error('Unable to load this store page');
  const page: { store_name: string; title: string; body: string } = await response.json();
  const store = await loadPublicStore(slug);
  return <PublicStoreShell slug={slug} store={store}><main className="min-h-screen bg-white"><article className="mx-auto max-w-4xl px-6 py-16"><h1 className="text-4xl font-semibold tracking-tight">{page.title}</h1><div className="mt-6 whitespace-pre-wrap text-gray-700">{page.body}</div></article></main></PublicStoreShell>;
}
