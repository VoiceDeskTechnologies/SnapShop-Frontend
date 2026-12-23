import type { FashionLayoutPreset } from '@/lib/storefront-sections';

export function resolveDemoFashionLayout(value?: string): FashionLayoutPreset {
  return value === 'editorial-luxe' || value === 'modern-boutique' ? value : 'bold-streetwear';
}
