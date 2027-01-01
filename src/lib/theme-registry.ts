import type { StorefrontTheme } from './hyperion';
import type { StorefrontSectionType } from './storefront-sections';
import { getLegacyThemeContract } from './storefront-sections';
import { productTemplateSchema } from '@/themes/shared/product/schema';
import { productTemplateFor, saveProductTemplate } from '@/themes/shared/product/template';
import type { PagePresentation } from './storefront-page-layout';
import type { ThemeTemplate, ThemeTemplateSchema } from './theme-template';
import { legacySectionLabels, legacySectionSettings } from '@/themes/shared/section-settings';
import { ThemeManifestSchema } from '@snapshop/theme-contract';

export interface ThemeManifest {
  id: StorefrontTheme;
  name: string;
  version: string;
  category: string;
  description: string;
  priceUsd: number;
  tier: 'free' | 'premium';
  sections: readonly StorefrontSectionType[];
  editorSettings: readonly string[];
  features: readonly string[];
  commerce: 'shared-snapshop-cart';
  contract: ReturnType<typeof ThemeManifestSchema.parse>;
  sectionSettings: typeof legacySectionSettings;
  sectionLabels: typeof legacySectionLabels;
  nativeTemplates?: Record<string, {
    schema: ThemeTemplateSchema;
    read: (value?: PagePresentation) => ThemeTemplate;
    write: (tree: ThemeTemplate, value?: PagePresentation) => PagePresentation;
  }>;
}

const fashionSections: StorefrontSectionType[] = [
  'announcement', 'header', 'menu', 'hero', 'slideshow', 'featured-products', 'collection-grid', 'collection-list', 'fashion-categories',
  'rich-text', 'image-text', 'video', 'image-gallery', 'benefits', 'faq', 'testimonials', 'product-ratings',
  'promotional-banner', 'logo-showcase', 'socials', 'footer',
];

const fashionManifest: ThemeManifest = {
  id: 'fashion-snapshop',
  name: 'Pretty N’ Pink',
  version: '1.0.0',
  category: 'Fashion & Clothing',
  description: 'A fashion storefront with Editorial Luxe, Bold Streetwear and Modern Boutique layouts, powered by the shared KwikPages storefront engine.',
  priceUsd: 0,
  tier: 'free',
  sections: fashionSections,
  editorSettings: ['Fashion layout', 'Logo and hero imagery', 'Section content and order', 'Footer social profiles and payment methods', 'Mobile preview', 'Shared cart and checkout settings'],
  features: ['Responsive storefront', 'Live products and collections', 'Product pages and shared cart', 'Editable campaign sections', 'Footer social and payment icons', 'Shared checkout'],
  commerce: 'shared-snapshop-cart',
  sectionSettings: legacySectionSettings,
  sectionLabels: legacySectionLabels,
  nativeTemplates: { product: { schema: productTemplateSchema, read: productTemplateFor, write: saveProductTemplate } },
  contract: ThemeManifestSchema.parse(getLegacyThemeContract('fashion-snapshop', 'Pretty N’ Pink', '1.0.0', fashionSections)),
};

export const themeRegistry: readonly ThemeManifest[] = [fashionManifest];
export const integratedThemes: readonly ThemeManifest[] = [];

export function getThemeManifest(slug: string) {
  return themeRegistry.find((theme) => theme.id === slug);
}
