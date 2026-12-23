import { notFound } from 'next/navigation';
import { CatalogCanvasDemo } from '@/components/theme-demo/catalog-canvas-demo';

export default async function ThemeDemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (slug !== 'fashion-snapshop') notFound();
  return <CatalogCanvasDemo theme="fashion-snapshop" />;
}
