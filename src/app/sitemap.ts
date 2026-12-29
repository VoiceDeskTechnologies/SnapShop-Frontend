import type { MetadataRoute } from 'next';
import { getPlatformOrigin } from '@/lib/storefront-url';

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = getPlatformOrigin();
  if (!origin) return [];
  return ['/', '/pricing', '/help', '/theme-demos/fashion-snapshop']
    .map(path => ({ url: origin + path }));
}
