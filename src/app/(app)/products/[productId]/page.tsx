import { notFound } from 'next/navigation';
import { ProductEditor, type ProductRecord } from '@/components/products/product-editor';
import { api } from '@/lib/api';
import { getStorefrontUrl } from '@/lib/storefront-url';
import { getContext } from '@/lib/session';

export const metadata = { title: 'Edit product' };

export default async function EditProductPage({ params }: { params: Promise<{ productId: string }> }) {
  const [{ store }, { productId }] = await Promise.all([getContext(), params]);
  const result = await api<{ product: Omit<ProductRecord, 'variants' | 'images' | 'assets'>; variants: ProductRecord['variants']; images: ProductRecord['images']; assets: ProductRecord['assets'] }>(`/stores/${store.id}/products/${productId}`);
  if (!result.ok) notFound();
  return <ProductEditor storefrontUrl={getStorefrontUrl(store.slug)} store={{ id: store.id, slug: store.slug, currency: store.currency }} product={{ ...result.data.product, variants: result.data.variants, images: result.data.images, assets: result.data.assets }} />;
}
