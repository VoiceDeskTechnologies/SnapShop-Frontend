import { notFound } from 'next/navigation';
import { loadPublicStore, PublicNativePage } from '@/components/storefront/public-store-shell';

export default async function PublicPolicyPage({ params }: { params: Promise<{ slug: string; handle: string }> }) {
  const { slug, handle } = await params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}/policies/${encodeURIComponent(handle)}`, { cache: 'no-store' });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to load policy');
  const policy: { store_name: string; title: string; body: string } = await response.json();
  const store = await loadPublicStore(slug);
  return <PublicNativePage slug={slug} store={store} path={`/policies/${handle}`} title={policy.title}><main className="min-h-screen bg-white">
    <article className="mx-auto max-w-4xl px-6 py-16">
      <h1 className="break-words text-4xl font-semibold tracking-tight">{policy.title}</h1>
      <div className="mt-6 whitespace-pre-wrap break-words text-gray-700">{policy.body}</div>
    </article>
  </main></PublicNativePage>;
}
