import { notFound } from 'next/navigation';
import { PrettyNpinkDemoCatalog } from '@/components/theme-demo/pretty-n-pink-demo-catalog';
import { resolveDemoFashionLayout } from '@/lib/demo-fashion-layout';

export default async function PrettyNpinkCollectionsPage({ params, searchParams }: { params: Promise<{ slug: string }>; searchParams: Promise<{ layout?: string }> }) {
  const [{ slug }, query] = await Promise.all([params, searchParams]);
  if (slug !== 'fashion-snapshop') notFound();
  return <PrettyNpinkDemoCatalog mode="collections" layout={resolveDemoFashionLayout(query.layout)} />;
}
