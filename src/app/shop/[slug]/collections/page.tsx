import { PublicNativePage, type PublicStoreData } from '@/components/storefront/public-store-shell';
import Link from 'next/link';
import { notFound } from 'next/navigation';


export default async function CollectionsPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}`, { cache: 'no-store' });
  if (response.status === 404) notFound();
  if (!response.ok) throw new Error('Unable to load collections');
  const store: Omit<PublicStoreData, 'collections'> & { collections: { id: string; title: string; handle: string; description: string; product_handles: string[]; image_url: string | null }[] } = await response.json();
  const base = `/shop/${encodeURIComponent(slug)}`;
  return <PublicNativePage store={store} slug={slug} path="/collections" title="Collections">
    <main className="ssc-collections-page min-h-screen bg-white px-6 py-14"><div className="mx-auto max-w-6xl">

      <h1 className="mt-6 text-4xl font-semibold">Collections</h1><p className="mt-2 text-sm text-gray-500">Browse products grouped by collection.</p>
      {store.collections.length ? <ul className="mt-9 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{store.collections.map((collection) => <li key={collection.id}><Link href={`${base}/collections/${encodeURIComponent(collection.handle)}`} className="group block overflow-hidden rounded-xl border border-gray-200 hover:border-gray-400"><div className="aspect-[4/3] overflow-hidden bg-gray-100">{collection.image_url ? <img src={collection.image_url} alt={collection.title} className="size-full object-cover transition duration-500 group-hover:scale-[1.03]"/> : <div className="grid size-full place-items-center text-4xl text-gray-300">◇</div>}</div><div className="p-5"><span className="text-lg font-medium">{collection.title}</span><span className="mt-2 block line-clamp-2 min-h-10 text-sm font-normal text-gray-500">{collection.description || 'Browse the products in this collection.'}</span><span className="mt-4 block text-xs font-medium text-gray-600">{collection.product_handles.length} {collection.product_handles.length === 1 ? 'product' : 'products'} · Shop collection →</span></div></Link></li>)}</ul> : <p className="mt-8 rounded-lg bg-gray-50 p-6 text-sm text-gray-600">No published collections are available yet.</p>}
    </div></main>
  </PublicNativePage>;
}
