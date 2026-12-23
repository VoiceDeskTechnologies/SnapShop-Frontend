import { notFound } from 'next/navigation';
import { PrettyNpinkDemoCatalog } from '@/components/theme-demo/pretty-n-pink-demo-catalog';
import { resolveDemoFashionLayout } from '@/lib/demo-fashion-layout';
import { prettyNpinkDemoProducts } from '@/lib/pretty-n-pink-demo';

export default async function PrettyNpinkProductDetailPage({ params, searchParams }: { params: Promise<{ slug: string; handle: string }>; searchParams: Promise<{ layout?: string }> }) {
  const [{ slug, handle }, query] = await Promise.all([params, searchParams]);
  if (slug !== 'fashion-snapshop' || !prettyNpinkDemoProducts.some((product) => product.handle === handle)) notFound();
  return <PrettyNpinkDemoCatalog mode="product" handle={handle} layout={resolveDemoFashionLayout(query.layout)} />;
}
