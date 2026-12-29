'use client';

import { useStorefrontMissingPage } from '@/components/storefront/storefront-missing-context';
import { useParams } from 'next/navigation';
import { StorefrontMissingPage } from '@/components/storefront/storefront-missing-page';

export default function StorefrontNotFound() {
  const { slug } = useParams<{ slug: string }>();
  return useStorefrontMissingPage() ?? <StorefrontMissingPage base={slug ? `/shop/${encodeURIComponent(slug)}` : ''}/>;
}
