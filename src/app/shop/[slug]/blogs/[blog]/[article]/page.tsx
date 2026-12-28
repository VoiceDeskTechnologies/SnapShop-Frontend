import { ThemeContentPage } from '@/components/storefront/theme-content-page';

export default async function ArticlePage({ params }: { params: Promise<{ slug: string; blog: string; article: string }> }) {
  const { slug, blog, article } = await params;
  return <ThemeContentPage slug={slug} blogHandle={blog} articleHandle={article}/>;
}
