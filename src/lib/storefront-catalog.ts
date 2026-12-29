import type { StorefrontSection } from '@/lib/storefront-sections';

export function resolveProductCardLayout(sections: StorefrontSection[] | undefined): 'standard' | 'editorial' | 'compact' | '3d' {
  const section = sections?.find((item) => item.enabled && (item.type === 'featured-products' || item.type === 'collection-grid'));
  const value = section?.settings.cardLayout;
  return value === 'editorial' || value === 'compact' || value === '3d' ? value : 'standard';
}

export function storefrontTagHandle(tag: string) {
  return tag.toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 100);
}
