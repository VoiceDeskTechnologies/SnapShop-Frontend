import { notFound } from 'next/navigation';
import { CollectionEditor, type CollectionProduct } from '@/components/products/collection-editor';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export const metadata = { title: 'Edit collection' };

export default async function EditCollectionPage({ params }: { params: Promise<{ collectionId: string }> }) {
  const [{ store }, { collectionId }] = await Promise.all([getContext(), params]);
  const [result, products] = await Promise.all([
    api<{
      collection: { id: string; title: string; handle: string; description: string; status: 'draft' | 'active'; image_asset_id: string | null };
      products: CollectionProduct[];
    }>(`/stores/${store.id}/collections/${collectionId}`),
    api<{ items: CollectionProduct[] }>(`/stores/${store.id}/products?limit=100`),
  ]);
  if (!result.ok) notFound();
  const productList = new Map(result.data.products.map(product => [product.id, product]));
  if (products.ok) for (const product of products.data.items) productList.set(product.id, product);

  return <CollectionEditor collection={{ ...result.data.collection, productIds: result.data.products.map(product => product.id) }}
    products={[...productList.values()]} />;
}
