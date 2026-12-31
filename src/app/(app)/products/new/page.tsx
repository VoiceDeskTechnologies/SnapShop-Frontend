import { ProductEditor } from '@/components/products/product-editor';
import { getStorefrontUrl } from '@/lib/storefront-url';
import { getContext } from '@/lib/session';

export const metadata = { title: 'Add product' };

export default async function NewProductPage() {
  const { store } = await getContext();
  return <ProductEditor storefrontUrl={getStorefrontUrl(store.slug)} store={{ id: store.id, slug: store.slug, currency: store.currency }} />;
}
