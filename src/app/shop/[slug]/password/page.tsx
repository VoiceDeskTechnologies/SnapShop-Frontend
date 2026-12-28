import { ThemeContentPage } from '@/components/storefront/theme-content-page';

export default async function PasswordTemplatePage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <ThemeContentPage slug={slug}/>;
}
