'use client';

import { useActionState, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowDown, ArrowLeft, ArrowUp, Search, X } from 'lucide-react';
import { saveCollection, deleteCollection, type FormState } from '@/app/actions';
import { Badge, Button, Card } from '@/components/ui/ui';
import { CollectionImageUpload } from './collection-image-upload';
import { CatalogSaveBar } from './catalog-save-bar';

export type CollectionProduct = { id: string; title: string; handle: string; status: string; image_id?: string | null };
type Collection = { id: string; title: string; handle: string; description: string; status: 'draft' | 'active'; image_asset_id?: string | null };
const field = 'mt-1 block w-full rounded-md border border-gray-300 bg-white px-2.5 py-2 text-sm font-normal';
const slugify = (value: string) => value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 120);

function ProductThumbnail({ product }: { product: CollectionProduct }) {
  return product.image_id ? (
    <Image src={`/products/${product.id}/images/${product.image_id}`} alt="" width={32} height={32}
      unoptimized className="size-8 shrink-0 rounded-md border border-gray-200 object-cover" />
  ) : (
    <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-md border border-gray-200 bg-[#f6f4f7] text-xs text-gray-600">{product.title.slice(0, 1).toUpperCase()}</span>
  );
}

export function CollectionEditor({ collection, products }: { collection?: Collection & { productIds: string[] }; products: CollectionProduct[] }) {
  const router = useRouter();
  const [state, action, pending] = useActionState(saveCollection, {} as FormState);
  const [title, setTitle] = useState(collection?.title ?? '');
  const [handle, setHandle] = useState(collection?.handle ?? '');
  const [handleTouched, setHandleTouched] = useState(Boolean(collection));
  const [description, setDescription] = useState(collection?.description ?? '');
  const [status, setStatus] = useState<'draft' | 'active'>(collection?.status ?? 'draft');
  const [selected, setSelected] = useState<string[]>(collection?.productIds ?? []);
  const [query, setQuery] = useState('');
  useEffect(() => { if (state.collectionId && !collection) router.replace(`/collections/${state.collectionId}`); }, [state.collectionId, collection, router]);

  const byId = new Map(products.map(product => [product.id, product]));
  const term = query.trim().toLowerCase();
  const visible = products.filter(product => [product.title, product.handle].some(value => value.toLowerCase().includes(term)));
  const toggleProduct = (id: string) => setSelected(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  function moveProduct(from: number, to: number) {
    setSelected(current => {
      const productId = current[from];
      if (!productId || to < 0 || to >= current.length) return current;
      const ordered = [...current];
      ordered.splice(from, 1);
      ordered.splice(to, 0, productId);
      return ordered;
    });
  }

  return (
    <div className="mx-auto max-w-6xl pb-8">
      <form action={action}>
        <CatalogSaveBar label={collection ? 'Collection changes' : 'Unsaved collection'} saveLabel="Save collection" pending={pending} onDiscard={() => router.push('/collections')} />
        <input type="hidden" name="collectionId" value={collection?.id ?? ''} />
        <input type="hidden" name="productIds" value={JSON.stringify(selected)} />
        <div className="mb-4">
          <Link href="/collections" className="mb-1.5 inline-flex items-center gap-1.5 text-sm text-gray-600 hover:text-gray-900"><ArrowLeft size={15} aria-hidden="true" /> Collections</Link>
          <h1 className="text-xl font-semibold tracking-tight">{collection ? <><span className="sr-only">Edit collection </span>{collection.title}</> : 'Create collection'}</h1>
        </div>
        {(state.error || state.success) && <p role={state.error ? 'alert' : 'status'}
          className={`mb-3 rounded-md p-3 text-sm ${state.error ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{state.error || state.success}</p>}
        <div className="grid items-start gap-3.5 lg:grid-cols-[minmax(0,2fr)_minmax(220px,1fr)]">
          <div className="min-w-0 space-y-3.5">
            <Card className="space-y-3 !p-4">
              <label className="block text-sm font-medium">Title
                <input name="title" value={title} required maxLength={255} className={field}
                  onChange={event => { setTitle(event.target.value); if (!handleTouched) setHandle(slugify(event.target.value)); }} />
              </label>
              <label className="block text-sm font-medium">Description
                <textarea name="description" value={description} onChange={event => setDescription(event.target.value)} rows={4} maxLength={20000}
                  className={field} placeholder="Tell customers what this collection is about" />
              </label>
            </Card>
            <Card className="!p-4">
              <h2 className="text-sm font-semibold">Collection type</h2>
              <p className="mt-2 inline-flex items-center gap-2 text-sm font-medium">
                <span className="size-2 rounded-full bg-[#a74f35]" aria-hidden="true" /> Manual
              </p>
              <p className="mt-0.5 text-xs text-gray-600">Choose which products to include and arrange the order shoppers see.</p>
            </Card>
            <Card className="overflow-hidden !p-0">
              <div className="flex items-start justify-between gap-2 border-b border-gray-200 px-4 py-3">
                <div><h2 className="text-sm font-semibold">Products</h2><p className="mt-0.5 text-xs text-gray-600">{selected.length} selected</p></div>
              </div>
              {selected.length > 0 ? (
                <ol className="divide-y divide-gray-200">
                  {selected.map((id, index) => {
                    const product = byId.get(id);
                    const name = product?.title ?? 'Unavailable product';
                    return (
                      <li key={id} className="flex min-h-12 flex-wrap items-center gap-2 px-3 py-1.5 text-[13px]">
                        <span className="w-5 shrink-0 text-right text-xs text-gray-500">{index + 1}.</span>
                        {product && <ProductThumbnail product={product} />}
                        <span className="min-w-24 flex-1 font-medium">{name}</span>
                        {product && <div><Badge value={product.status} /></div>}
                        <div className="ml-auto flex gap-0.5">
                          <button type="button" aria-label={`Move ${name} up`} disabled={index === 0} onClick={() => moveProduct(index, index - 1)}
                            className="grid size-8 place-items-center rounded-md hover:bg-gray-100 disabled:opacity-30"><ArrowUp size={14} /></button>
                          <button type="button" aria-label={`Move ${name} down`} disabled={index === selected.length - 1} onClick={() => moveProduct(index, index + 1)}
                            className="grid size-8 place-items-center rounded-md hover:bg-gray-100 disabled:opacity-30"><ArrowDown size={14} /></button>
                          <button type="button" aria-label={`Remove ${name}`} onClick={() => toggleProduct(id)}
                            className="grid size-8 place-items-center rounded-md hover:bg-red-50 hover:text-red-700"><X size={14} /></button>
                        </div>
                      </li>
                    );
                  })}
                </ol>
              ) : <p className="px-4 py-3 text-sm text-gray-600">Choose products to add them to this collection.</p>}
              <details className="border-t border-gray-200">
                <summary className="cursor-pointer px-4 py-3 text-sm font-medium hover:bg-gray-50">Browse products</summary>
                <div className="px-4 pb-3">
                  <label className="flex items-center gap-2 rounded-md border border-gray-300 px-2.5 focus-within:ring-2 focus-within:ring-brand-500/50">
                    <Search size={15} aria-hidden="true" className="text-gray-500" />
                    <input type="search" value={query} onChange={event => setQuery(event.target.value)} aria-label="Search products" placeholder="Search products"
                      className="min-w-0 flex-1 border-0 bg-transparent py-2 text-sm !outline-none !ring-0 !shadow-none" />
                  </label>
                </div>
                <div className="max-h-72 divide-y divide-gray-200 overflow-y-auto border-t border-gray-100">
                  {visible.length ? visible.map(product => (
                    <label key={product.id} className="flex min-h-11 cursor-pointer items-center gap-2 px-4 py-1.5 text-sm hover:bg-gray-50">
                      <input type="checkbox" checked={selected.includes(product.id)} onChange={() => toggleProduct(product.id)} className="size-4 accent-[#a74f35]" />
                      <ProductThumbnail product={product} />{product.title}
                    </label>
                  )) : <p className="px-4 py-3 text-sm text-gray-600">No products match your search.</p>}
                </div>
              </details>
            </Card>
          </div>
          <aside className="min-w-0 space-y-3.5">
            <Card className="!p-4">
              <h2 className="mb-2.5 text-sm font-semibold">Publishing</h2>
              <label className="block text-sm font-medium">Online Store
                <select name="status" value={status} onChange={event => setStatus(event.target.value as typeof status)} className={field}>
                  <option value="draft">Draft</option><option value="active">Active</option>
                </select>
              </label>
              <p className="mt-1.5 text-xs text-gray-600">{status === 'active' ? 'Available on the published storefront.' : 'Hidden on the storefront.'}</p>
            </Card>
            {collection ? <CollectionImageUpload collectionId={collection.id} assetId={collection.image_asset_id} collectionTitle={collection.title} /> : (
              <Card className="!p-4"><h2 className="text-sm font-semibold">Collection image</h2><p className="mt-1 text-xs text-gray-600">Save to add a cover image.</p></Card>
            )}
            <Card className="!p-4">
              <h2 className="mb-2.5 text-sm font-semibold">Collection URL</h2>
              <label className="block text-sm font-medium">URL handle
                <span className="mt-1 flex min-w-0 items-center gap-1 rounded-md border border-gray-300 px-2 text-sm text-gray-600">
                  <span className="shrink-0">/collections/</span>
                  <input name="handle" value={handle} onChange={event => { setHandleTouched(true); setHandle(slugify(event.target.value)); }}
                    required maxLength={120} className="min-w-0 flex-1 py-2 font-normal text-gray-900" />
                </span>
              </label>
            </Card>
          </aside>
        </div>
      </form>
      {collection && <form action={deleteCollection} className="mt-5" onSubmit={event => {
        if (!window.confirm(`Delete “${collection.title}”?`)) event.preventDefault();
      }}>
        <input type="hidden" name="collectionId" value={collection.id} /><Button type="submit" variant="danger">Delete collection</Button>
      </form>}
    </div>
  );
}
