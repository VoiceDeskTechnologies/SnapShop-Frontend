import { PublicAliasPage } from '@/components/storefront/public-alias-page';

export default async function Page({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  return <PublicAliasPage slug={slug} handle="contact-information" kind="policy" />;
}
