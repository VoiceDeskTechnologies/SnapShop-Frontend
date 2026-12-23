import { ProductEditor } from '@/components/products/product-editor';
import { getContext } from '@/lib/session';

export const metadata = { title: 'Add product' };

export default async function NewProductPage() {
  const { store } = await getContext();
  return <ProductEditor store={{ id: store.id, slug: store.slug, currency: store.currency }} />;
}
