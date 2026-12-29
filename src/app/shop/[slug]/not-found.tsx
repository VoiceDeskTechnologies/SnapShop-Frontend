'use client';

import { useParams } from 'next/navigation';
import { StorefrontMissingPage } from '@/components/storefront/storefront-missing-page';

export default function StorefrontNotFound() {
  const { slug } = useParams<{ slug: string }>();
  return <StorefrontMissingPage base={slug ? `/shop/${encodeURIComponent(slug)}` : ''}/>;
}
