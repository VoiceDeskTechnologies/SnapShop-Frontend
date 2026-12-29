import type { MetadataRoute } from 'next';
import { getPlatformOrigin } from '@/lib/storefront-url';

export default function robots(): MetadataRoute.Robots {
  const origin = getPlatformOrigin();
  return {
    rules: { userAgent: '*', allow: '/', disallow: ['/admin', '/api/', '/auth/', '/dashboard', '/online-store', '/platform-checkout', '/theme-editor-preview'] },
    sitemap: origin ? `${origin}/sitemap.xml` : undefined,
  };
}
