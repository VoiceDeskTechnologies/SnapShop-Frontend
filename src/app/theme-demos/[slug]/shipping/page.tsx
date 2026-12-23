import { notFound } from 'next/navigation';
import { ShoppingBagProvider } from '@/components/theme-demo/shopping-bag';
import { DemoShippingPage } from '@/components/theme-demo/demo-shipping-page';
import { prettyNpinkDemoProducts } from '@/lib/pretty-n-pink-demo';

const slug = 'fashion-snapshop';
export default async function DemoShippingRoute({ params }: { params: Promise<{ slug: string }> }) {
  const route = await params;
  if (route.slug !== slug) notFound();
  const products = prettyNpinkDemoProducts.map((product) => ({ id: product.handle, title: product.title, priceCents: product.priceCents, href: `/theme-demos/${slug}/products/${product.handle}` }));
  return <ShoppingBagProvider storeSlug={`theme-preview-${slug}`} products={products} currency="USD" themeClass="ssc-theme-fashion-snapshop"><DemoShippingPage /></ShoppingBagProvider>;
}
