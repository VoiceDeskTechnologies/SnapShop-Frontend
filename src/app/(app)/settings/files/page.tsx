import Link from 'next/link';
import { FileImage, FolderOpen, Package, Store } from 'lucide-react';
import { Card, ErrorState, PageHeader, describeApiError } from '@/components/ui/ui';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

interface ProductFile { id: string; title: string; image_id: string | null; status: string }
interface Storefront { draft: { heroImageId?: string }; published: { heroImageId?: string } | null }

export default async function FilesPage() {
  const { store } = await getContext();
  const [products, storefront] = await Promise.all([
    api<{ items: ProductFile[]; total: number }>(`/stores/${store.id}/products?limit=100`),
    api<Storefront>(`/stores/${store.id}/storefront`),
  ]);
  if (!products.ok) return <ErrorState message={describeApiError(products.status, products.error)} />;
  if (!storefront.ok) return <ErrorState message={describeApiError(storefront.status, storefront.error)} />;
  const images = products.data.items.filter((product) => product.image_id);
  const heroDraft = Boolean(storefront.data.draft.heroImageId);
  const heroLive = Boolean(storefront.data.published?.heroImageId);
  return <div className="space-y-5">
    <PageHeader title="Files" description="Review images currently attached to your products and storefront." />
    <div className="grid gap-3 sm:grid-cols-3">
      <Card><p className="text-xs uppercase tracking-wide text-gray-500">Product images</p><p className="mt-2 text-2xl font-semibold">{images.length}</p><p className="mt-1 text-xs text-gray-500">Across the first {products.data.items.length} products</p></Card>
      <Card><p className="text-xs uppercase tracking-wide text-gray-500">Banner in draft</p><p className="mt-2 text-2xl font-semibold">{heroDraft ? 'Added' : 'None'}</p></Card>
      <Card><p className="text-xs uppercase tracking-wide text-gray-500">Published banner</p><p className="mt-2 text-2xl font-semibold">{heroLive ? 'Live' : 'None'}</p></Card>
    </div>
    <div className="grid gap-4 lg:grid-cols-2">
      <Card><div className="flex items-start gap-3"><span className="grid size-10 place-items-center rounded-lg bg-brand-50 text-brand-700"><Package className="size-5" aria-hidden="true" /></span><div><h2 className="font-semibold">Product media</h2><p className="mt-1 text-sm text-gray-500">Images are managed from their product records.</p></div></div>
        {images.length === 0 ? <p className="mt-5 text-sm text-gray-600">No product images are attached yet.</p> : <ul className="mt-5 divide-y divide-gray-100">{images.slice(0, 8).map((product) => <li key={product.id} className="flex items-center justify-between gap-3 py-3 text-sm"><span className="flex min-w-0 items-center gap-2 truncate"><FileImage className="size-4 shrink-0 text-gray-400" aria-hidden="true" />{product.title}</span><span className="text-xs text-gray-500">{product.status}</span></li>)}</ul>}
        <Link href="/products" className="mt-4 inline-flex items-center gap-2 text-sm text-brand-700 hover:underline">Manage products <Package className="size-4" aria-hidden="true" /></Link>
      </Card>
      <Card><div className="flex items-start gap-3"><span className="grid size-10 place-items-center rounded-lg bg-gray-100 text-gray-700"><Store className="size-5" aria-hidden="true" /></span><div><h2 className="font-semibold">Storefront media</h2><p className="mt-1 text-sm text-gray-500">Banner images live with your storefront draft.</p></div></div>
        <div className="mt-5 space-y-3 text-sm"><p>Draft banner: <strong>{heroDraft ? 'Image saved' : 'No image'}</strong></p><p>Published banner: <strong>{heroLive ? 'Image live' : 'No image'}</strong></p></div>
        <Link href="/online-store/editor" className="mt-4 inline-flex items-center gap-2 text-sm text-brand-700 hover:underline">Manage storefront images <FolderOpen className="size-4" aria-hidden="true" /></Link>
      </Card>
    </div>
    <Card><h2 className="font-semibold">Shared file library</h2><p className="mt-2 text-sm leading-6 text-gray-600">A shared upload library is not connected yet. For now, upload product images from Products and banner images from Online Store.</p></Card>
  </div>;
}
