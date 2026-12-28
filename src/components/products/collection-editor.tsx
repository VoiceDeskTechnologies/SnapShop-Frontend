'use client';

import { useActionState, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Search, X } from 'lucide-react';
import { saveCollection, deleteCollection, type FormState } from '@/app/actions';
import { Button } from '@/components/ui/ui';
import { CollectionImageUpload } from '@/components/products/collection-image-upload';

type Product = { id: string; title: string; handle: string; status: string; image_id?: string | null };
type Collection = { id: string; title: string; handle: string; description: string; status: 'draft' | 'active'; image_asset_id?: string | null };
const field = 'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-[#FFA07A] focus:ring-2 focus:ring-[#FFA07A]/20';
const slugify = (value: string) => value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 120);

export function CollectionEditor({ collection, products }: { collection?: Collection & { productIds: string[] }; products: Product[] }) {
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
  const selectedProducts = useMemo(() => products.filter((product) => selected.includes(product.id)), [products, selected]);
  const visibleProducts = useMemo(() => products.filter((product) => product.title.toLowerCase().includes(query.toLowerCase())), [products, query]);
  const toggleProduct = (id: string) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : [...current, id]);

  return <>
    <form action={action} className="mx-auto max-w-7xl pb-10">
      <input type="hidden" name="collectionId" value={collection?.id ?? ''}/><input type="hidden" name="productIds" value={JSON.stringify(selected)}/>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3"><div><Link href="/collections" className="mb-2 inline-flex items-center gap-1 text-sm text-gray-500"><ArrowLeft size={15}/> Collections</Link><h1 className="text-2xl font-semibold">{collection ? 'Edit collection' : 'Create collection'}</h1></div><div className="flex gap-2"><Button type="button" variant="secondary" onClick={() => router.push('/collections')}>Discard</Button><Button type="submit" disabled={pending}>{pending ? 'Saving...' : 'Save collection'}</Button></div></div>
      {(state.error || state.success) && <p role="status" className={`mb-4 rounded-lg p-3 text-sm ${state.error ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'}`}>{state.error || state.success}</p>}
      <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-5">
          {collection && <CollectionImageUpload collectionId={collection.id} assetId={collection.image_asset_id} collectionTitle={collection.title}/>}
          {!collection && <section className="rounded-xl border border-dashed border-gray-300 bg-white p-5 text-sm text-gray-600">Save the collection first to add its cover image.</section>}
          <section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold">Collection information</h2><label className="mb-4 block text-sm font-medium">Title<input name="title" value={title} onChange={(event) => { setTitle(event.target.value); if (!handleTouched) setHandle(slugify(event.target.value)); }} required maxLength={255} className={`${field} mt-1.5 font-normal`}/></label><label className="block text-sm font-medium">Description<textarea name="description" value={description} onChange={(event) => setDescription(event.target.value)} rows={5} maxLength={20000} className={`${field} mt-1.5 resize-y font-normal`} placeholder="Tell customers what this collection is about"/></label></section>
          <section className="overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"><div className="border-b border-gray-200 p-5"><div className="flex items-start justify-between gap-3"><div><h2 className="font-semibold">Products</h2><p className="mt-1 text-xs text-gray-500">Choose the products customers will see in this collection.</p></div><span className="shrink-0 rounded-full bg-gray-100 px-2.5 py-1 text-xs font-medium text-gray-700">{selected.length} selected</span></div><label className="relative mt-4 block"><Search size={16} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/><input role="searchbox" value={query} onChange={(event) => setQuery(event.target.value)} className={`${field} pl-9`} placeholder="Search products" aria-label="Search products"/></label></div>
            <div className="max-h-[420px] divide-y divide-gray-100 overflow-y-auto">{visibleProducts.length ? visibleProducts.map((product) => <label key={product.id} className="flex cursor-pointer items-center gap-3 px-5 py-3 hover:bg-gray-50"><input type="checkbox" checked={selected.includes(product.id)} onChange={() => toggleProduct(product.id)} className="size-4 accent-[#FFA07A]"/>{product.image_id ? <img src={`/products/${product.id}/images/${product.image_id}`} alt="" className="size-10 shrink-0 rounded-lg border border-gray-200 object-cover"/> : <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-gray-200 bg-gray-50 text-xs text-gray-400">{product.title.slice(0, 1).toUpperCase()}</span>}<span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium">{product.title}</span><span className="text-xs text-gray-500">/{product.handle}</span></span><span className="rounded-full bg-gray-100 px-2 py-0.5 text-[10px] capitalize text-gray-600">{product.status}</span></label>) : <p className="p-6 text-center text-sm text-gray-500">No products match your search.</p>}</div>
            {selectedProducts.length > 0 && <div className="border-t border-gray-200 bg-gray-50 px-5 py-3"><p className="mb-2 text-xs font-medium text-gray-600">Selected products</p><div className="flex flex-wrap gap-2">{selectedProducts.map((product) => <button key={product.id} type="button" onClick={() => toggleProduct(product.id)} className="inline-flex items-center gap-1 rounded-full border border-gray-200 bg-white px-2.5 py-1 text-xs text-gray-700 hover:border-red-200 hover:text-red-700">{product.title}<X size={12}/></button>)}</div></div>}
          </section>
        </div>
        <aside className="space-y-5"><section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"><h2 className="mb-4 font-semibold">Publishing</h2><label className="block text-sm font-medium">Status<select name="status" value={status} onChange={(event) => setStatus(event.target.value as 'draft' | 'active')} className={`${field} mt-1.5 font-normal`}><option value="draft">Draft</option><option value="active">Active</option></select></label><p className="mt-2 text-xs leading-5 text-gray-500">Active collections are available to customers on your published storefront.</p></section><section className="rounded-xl border border-gray-200 bg-white p-5 shadow-sm"><h2 className="mb-1 font-semibold">Collection URL</h2><p className="mb-3 text-xs text-gray-500">Set a short, readable address for this collection.</p><div className="flex items-center rounded-lg border border-gray-300 px-3 text-sm text-gray-500"><span className="shrink-0">/collections/</span><input name="handle" value={handle} onChange={(event) => { setHandleTouched(true); setHandle(slugify(event.target.value)); }} required maxLength={120} className="min-w-0 flex-1 py-2 text-gray-900 outline-none"/></div></section></aside>
      </div>
    </form>
    {collection && <form action={deleteCollection} className="mx-auto max-w-7xl"><input type="hidden" name="collectionId" value={collection.id}/><Button type="submit" variant="danger" className="text-xs">Delete collection</Button></form>}
  </>;
}
