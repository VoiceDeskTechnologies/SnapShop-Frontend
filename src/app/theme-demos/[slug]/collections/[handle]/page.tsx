import { notFound } from 'next/navigation';
import { PrettyNpinkDemoCatalog } from '@/components/theme-demo/pretty-n-pink-demo-catalog';
import { resolveDemoFashionLayout } from '@/lib/demo-fashion-layout';
import { prettyNpinkDemoCollections } from '@/lib/pretty-n-pink-demo';

export default async function PrettyNpinkCollectionDetailPage({ params, searchParams }: { params: Promise<{ slug: string; handle: string }>; searchParams: Promise<{ layout?: string }> }) {
  const [{ slug, handle }, query] = await Promise.all([params, searchParams]);
  if (slug !== 'fashion-snapshop' || !prettyNpinkDemoCollections.some((collection) => collection.handle === handle)) notFound();
  return <PrettyNpinkDemoCatalog mode="collection" handle={handle} layout={resolveDemoFashionLayout(query.layout)} />;
}
