import { ThemeContentPage } from '@/components/storefront/theme-content-page';

export default async function BlogPage({ params }: { params: Promise<{ slug: string; blog: string }> }) {
  const { slug, blog } = await params;
  return <ThemeContentPage slug={slug} blogHandle={blog}/>;
}
