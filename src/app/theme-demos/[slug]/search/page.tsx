import { notFound } from 'next/navigation';
import { PrettyNpinkDemoCatalog } from '@/components/theme-demo/pretty-n-pink-demo-catalog';
import { resolveDemoFashionLayout } from '@/lib/demo-fashion-layout';

export default async function DemoSearchPage({ params, searchParams }: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ layout?: string; q?: string }>;
}) {
  const [{ slug }, { layout, q }] = await Promise.all([params, searchParams]);
  if (slug !== 'fashion-snapshop') notFound();
  return <PrettyNpinkDemoCatalog mode="search" layout={resolveDemoFashionLayout(layout)} query={typeof q === 'string' ? q.slice(0, 120) : ''}/>;
}
