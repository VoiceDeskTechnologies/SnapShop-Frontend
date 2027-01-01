import type { ThemeManifestSchema } from '@snapshop/theme-contract';
import type { StorefrontSectionType } from '@/lib/storefront-sections';
import type { SettingSchema } from '@/lib/theme-setting-schema';

export const legacySectionLabels: Partial<Record<StorefrontSectionType, { key: string; label: string; type?: string; options?: string[] }[]>> = {
  menu: [{ key: 'useMainMenu', label: 'Use store header links' }, { key: 'align', label: 'Menu alignment' }, { key: 'background', label: 'Menu background' }, { key: 'color', label: 'Link color' }],
  announcement: [{ key: 'text', label: 'Announcement text' }, { key: 'link', label: 'Link destination' }, { key: 'background', label: 'Bar color', type: 'color' }, { key: 'color', label: 'Text color', type: 'color' }, { key: 'align', label: 'Text alignment', type: 'select', options: ['left', 'center', 'right'] }, { key: 'height', label: 'Bar height (pixels)', type: 'number' }, { key: 'motion', label: 'Display', type: 'select', options: ['still', 'scroll'] }, { key: 'speed', label: 'Scroll duration (seconds)', type: 'number' }, { key: 'showOnMobile', label: 'Show on mobile', type: 'checkbox' }],
  header: [{ key: 'logoAlt', label: 'Logo description' }, { key: 'navAlignment', label: 'Desktop menu alignment', type: 'select', options: ['left', 'center', 'right'] }, { key: 'mobileAlignment', label: 'Mobile logo alignment', type: 'select', options: ['left', 'center', 'right'] }, { key: 'mobileMenuSide', label: 'Mobile menu opens on', type: 'select', options: ['left', 'right'] }, { key: 'background', label: 'Background color', type: 'color' }, { key: 'color', label: 'Text color', type: 'color' }, { key: 'sticky', label: 'Stick to top when scrolling', type: 'checkbox' }],
  hero: [{ key: 'eyebrow', label: 'Eyebrow' }, { key: 'heading', label: 'Heading' }, { key: 'text', label: 'Description', type: 'textarea' }, { key: 'buttonText', label: 'Button label' }, { key: 'buttonUrl', label: 'Button link' }, { key: 'height', label: 'Section height (pixels)', type: 'number' }, { key: 'background', label: 'Background color', type: 'color' }, { key: 'color', label: 'Text color', type: 'color' }, { key: 'align', label: 'Text alignment', type: 'select', options: ['left', 'center'] }],
  slideshow: [{ key: 'heading', label: 'Heading' }],
  'featured-products': [{ key: 'heading', label: 'Heading' }, { key: 'count', label: 'Products to show', type: 'number' }, { key: 'columns', label: 'Desktop columns', type: 'number' }, { key: 'cardLayout', label: 'Product card style', type: 'select', options: ['standard', 'editorial', 'compact', '3d'] }, { key: 'alignment', label: 'Product text alignment', type: 'select', options: ['left', 'center', 'right'] }],
  'collection-grid': [{ key: 'heading', label: 'Heading' }, { key: 'tag', label: 'Product tag filter' }, { key: 'count', label: 'Products to show', type: 'number' }, { key: 'columns', label: 'Desktop columns', type: 'number' }, { key: 'cardLayout', label: 'Product card style', type: 'select', options: ['standard', 'editorial', 'compact', '3d'] }, { key: 'alignment', label: 'Product text alignment', type: 'select', options: ['left', 'center', 'right'] }],
  'collection-list': [{ key: 'heading', label: 'Heading' }, { key: 'count', label: 'Categories to show', type: 'number' }],
  'fashion-categories': [{ key: 'heading', label: 'Heading' }],
  'rich-text': [{ key: 'eyebrow', label: 'Eyebrow' }, { key: 'heading', label: 'Heading' }, { key: 'text', label: 'Text', type: 'richtext' }, { key: 'align', label: 'Alignment', type: 'select', options: ['left', 'center'] }, { key: 'background', label: 'Background color', type: 'color' }, { key: 'color', label: 'Text color', type: 'color' }],
  'image-text': [{ key: 'heading', label: 'Heading' }, { key: 'text', label: 'Text', type: 'textarea' }, { key: 'imageAlt', label: 'Image description' }, { key: 'buttonText', label: 'Button label' }, { key: 'buttonUrl', label: 'Button link' }, { key: 'background', label: 'Background color', type: 'color' }, { key: 'color', label: 'Text color', type: 'color' }],
  video: [{ key: 'heading', label: 'Heading' }, { key: 'text', label: 'Description', type: 'textarea' }],
  'image-gallery': [{ key: 'heading', label: 'Heading' }],
  benefits: [{ key: 'heading', label: 'Heading' }, { key: 'items', label: 'One benefit per line', type: 'textarea' }],
  faq: [{ key: 'heading', label: 'Heading' }, { key: 'items', label: 'Questions and answers (one per line, separated by |)', type: 'textarea' }],
  testimonials: [{ key: 'heading', label: 'Heading' }, { key: 'items', label: 'One customer quote per line: quote | customer name', type: 'textarea' }],
  'product-ratings': [{ key: 'rating', label: 'Average rating' }, { key: 'reviewCount', label: 'Review count', type: 'number' }, { key: 'heading', label: 'Widget heading' }, { key: 'items', label: 'Reviews, one per line: title | review | buyer label', type: 'textarea' }],
  'promotional-banner': [{ key: 'eyebrow', label: 'Eyebrow' }, { key: 'heading', label: 'Heading' }, { key: 'text', label: 'Text', type: 'textarea' }, { key: 'buttonText', label: 'Button label' }, { key: 'buttonUrl', label: 'Button link' }, { key: 'background', label: 'Background color', type: 'color' }, { key: 'color', label: 'Text color', type: 'color' }],
  'logo-showcase': [{ key: 'heading', label: 'Heading' }, { key: 'items', label: 'One name per line, or name | logo image URL', type: 'textarea' }, { key: 'motion', label: 'Display', type: 'select', options: ['scroll', 'still'] }, { key: 'speed', label: 'Marquee duration (seconds)', type: 'number' }],
  socials: [{ key: 'heading', label: 'Section heading' }, { key: 'items', label: 'One profile per line: platform | full profile URL (instagram, facebook, x, tiktok, youtube, pinterest, linkedin)', type: 'textarea' }],
  footer: [{ key: 'heading', label: 'Footer description' }, { key: 'background', label: 'Footer background color', type: 'color' }, { key: 'color', label: 'Footer text color', type: 'color' }, { key: 'policyAlignment', label: 'Policy links alignment', type: 'select', options: ['left', 'center', 'right'] }, { key: 'showNewsletter', label: 'Show email signup', type: 'checkbox' }, { key: 'newsletterHeading', label: 'Email signup heading' }, { key: 'newsletterText', label: 'Email signup description', type: 'textarea' }, { key: 'newsletterAlignment', label: 'Email signup alignment', type: 'select', options: ['left', 'center', 'right'] }, { key: 'paymentAlignment', label: 'Payment icons alignment', type: 'select', options: ['left', 'center', 'right'] }, { key: 'poweredByAlignment', label: 'Powered by KwikPages alignment', type: 'select', options: ['left', 'center', 'right'] }],
};

export function legacySectionSettings(type: StorefrontSectionType, definition: ReturnType<typeof ThemeManifestSchema.parse>['sections'][string]): SettingSchema[] {
  const manuallyManagedMedia = new Set(['logoUrl', 'slides']);
  return [
    ...definition.settings.filter(field => !(type === 'fashion-categories' && field.id === 'items')).map(field => ({
      ...field,
      type: field.type === 'image' ? 'image_picker' : field.type,
      dynamicSources: [...(field.dynamicSources.length ? field.dynamicSources : ['store', 'product', 'collection', 'page']), 'metafield'],
    })),
    ...(type === 'featured-products' ? [{ id: 'productHandles', label: 'Choose products', type: 'product_list', limit: 24 }] : []),
    ...(type === 'collection-list' ? [{ id: 'collectionHandles', label: 'Choose collections', type: 'collection_list', limit: 12 }] : []),
    ...(type === 'hero' || type === 'image-text' ? [
      { id: 'imageAlt', label: 'Image alt text', type: 'text' },
      { id: 'imageFocal', label: 'Image focal point', type: 'focal_point' },
    ] : []),
    ...(type === 'slideshow' ? [
      { id: 'autoRotate', label: 'Auto-rotate slides', type: 'checkbox', default: true },
      { id: 'slideDuration', label: 'Time between slides', type: 'range', default: 6, min: 2, max: 30, unit: 's', visible_if: { setting: 'autoRotate', equals: true } },
    ] : []),
    ...(type === 'video' ? [
      { id: 'externalVideoUrl', label: 'External video', type: 'video_url' },
      { id: 'videoAutoPlay', label: 'Autoplay hosted video', type: 'checkbox' },
      { id: 'videoLoop', label: 'Loop hosted video', type: 'checkbox' },
      { id: 'videoMuted', label: 'Mute hosted video', type: 'checkbox' },
    ] : []),
    ...(type === 'hero' ? [{ id: 'videoUrl', type: 'video', label: 'Background video' }] : []),
    ...(type === 'video' ? [
      { id: 'videoUrl', type: 'video', label: 'Section video' },
      { id: 'posterUrl', type: 'image_picker', label: 'Video poster image' },
    ] : []),
    ...(type === 'image-gallery' ? [{ id: 'images', type: 'image_picker', label: 'Gallery images', multiple: true }] : []),
    ...(type === 'logo-showcase' ? [{ id: 'imageUrls', type: 'image_picker', label: 'Brand and press logos', multiple: true }] : []),
    { id: 'colorScheme', label: 'Color scheme', type: 'color_scheme' },
    { id: 'backgroundGradient', label: 'Background gradient', type: 'color_background' },
  ].filter((field, index, fields) => !manuallyManagedMedia.has(field.id) && fields.findLastIndex(item => item.id === field.id) === index);
}
