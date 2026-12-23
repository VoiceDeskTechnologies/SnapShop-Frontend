import { CollectionEditor } from '@/components/products/collection-editor';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export const metadata = { title: 'Create collection' };

export default async function NewCollectionPage() {
  const { store } = await getContext();
  const products = await api<{ items: { id: string; title: string; handle: string; status: string; image_id: string | null }[] }>(`/stores/${store.id}/products?limit=100`);
  return <CollectionEditor products={products.ok ? products.data.items : []}/>;
}
