import { notFound } from 'next/navigation';
import { CollectionEditor } from '@/components/products/collection-editor';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export const metadata = { title: 'Edit collection' };

export default async function EditCollectionPage({ params }: { params: Promise<{ collectionId: string }> }) {
  const [{ store }, { collectionId }] = await Promise.all([getContext(), params]);
  const [result, products] = await Promise.all([
    api<{ collection: { id: string; title: string; handle: string; description: string; status: 'draft' | 'active' }; products: { id: string }[] }>(`/stores/${store.id}/collections/${collectionId}`),
    api<{ items: { id: string; title: string; handle: string; status: string; image_id: string | null }[] }>(`/stores/${store.id}/products?limit=100`),
  ]);
  if (!result.ok) notFound();
  return <CollectionEditor collection={{ ...result.data.collection, productIds: result.data.products.map((product) => product.id) }} products={products.ok ? products.data.items : []}/>;
}
