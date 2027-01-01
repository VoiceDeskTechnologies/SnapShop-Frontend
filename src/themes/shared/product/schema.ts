import type { SettingSchema } from '@/lib/theme-setting-schema';
import type { ThemeTemplateSchema } from '@/lib/theme-template';
import { productExtraBlocks, productInformationBlocks, type ProductBlockStyle, type ProductInspectorTarget } from '@/lib/product-template';
import { variantPickerSettings } from './variant-picker-schema';

type Key = keyof ProductBlockStyle;
type Field = { key: Key; label: string; options?: Record<string, string>; flag?: boolean; long?: boolean; number?: [number, number]; color?: boolean };

const fields: Partial<Record<ProductInspectorTarget, Field[]>> = {
  browse: [{ key: 'mode', label: 'Destination', options: { collection: 'Collections', products: 'All products' } }],
  vendor: [{ key: 'mode', label: 'Text style', options: { uppercase: 'Uppercase', subtitle: 'Subtitle', body: 'Body' } }, { key: 'enabled', label: 'Link to vendor search', flag: true }],
  title: [{ key: 'mode', label: 'Heading tag', options: { h1: 'H1', h2: 'H2' } }, { key: 'lineHeight', label: 'Line height (%)', number: [90, 180] }],
  rating: [{ key: 'accent', label: 'Star color', color: true }, { key: 'mode', label: 'Review count format', options: { compact: '5 (1)', detailed: '5.0 ? 1 review' } }, { key: 'enabled', label: 'Hide when there are no reviews', flag: true }],
  price: [{ key: 'enabled', label: 'Show shipping and tax note', flag: true }, { key: 'mode', label: 'Sale badge', options: { sale: 'Sale', savings: 'Save percentage' } }, { key: 'accent', label: 'Compare-at price color', color: true }],
  sku: [{ key: 'label', label: 'Prefix label' }, { key: 'mode', label: 'Identifier', options: { sku: 'SKU', barcode: 'Barcode' } }],
  inventory: [{ key: 'count', label: 'Low-stock threshold', number: [0, 99] }, { key: 'enabled', label: 'Show status dot', flag: true }, { key: 'label', label: 'In-stock text' }, { key: 'body', label: 'Low-stock text ({count} inserts quantity)' }, { key: 'source', label: 'Out-of-stock text' }],
  quantity: [{ key: 'enabled', label: 'Hide quantity label', flag: true }, { key: 'count', label: 'Corner radius (px)', number: [0, 40] }, { key: 'compact', label: 'Place beside Add to cart when adjacent', flag: true }],
  purchase: [{ key: 'label', label: 'Add to cart label' }, { key: 'mode', label: 'Button style', options: { solid: 'Solid', outline: 'Outline' } }, { key: 'compact', label: 'Fit button to text', flag: true }, { key: 'enabled', label: 'Show Buy it now', flag: true }, { key: 'secondary', label: 'Hide installed wishlist action', flag: true }],
  description: [{ key: 'label', label: 'Heading label' }, { key: 'mode', label: 'Description style', options: { plain: 'Plain text', accordion: 'Accordion' } }, { key: 'enabled', label: 'Show Read more on long descriptions', flag: true }],
  accordion: [{ key: 'label', label: 'Row heading' }, { key: 'icon', label: 'Icon', options: { truck: 'Truck', ruler: 'Ruler', leaf: 'Leaf', heart: 'Heart' } }, { key: 'body', label: 'Fallback content', long: true }],
  badges: [{ key: 'body', label: 'Badge labels, one per line (up to 3)', long: true }, { key: 'icon', label: 'Icon style', options: { truck: 'Truck', ruler: 'Ruler', leaf: 'Leaf', heart: 'Heart' } }],
  tags: [{ key: 'mode', label: 'Tags style', options: { inline: 'Inline text', pills: 'Pills', hidden: 'Hide tags' } }, { key: 'enabled', label: 'Show share button', flag: true }],
  embed: [{ key: 'body', label: 'HTML markup', long: true }],
  recommendations: [{ key: 'label', label: 'Heading' }, { key: 'columns', label: 'Desktop columns', number: [2, 5] }, { key: 'count', label: 'Maximum products', number: [4, 10] }, { key: 'mode', label: 'Image ratio', options: { portrait: 'Portrait', square: 'Square' } }, { key: 'enabled', label: 'Show quick add for single-variant products', flag: true }],
  usp: [{ key: 'label', label: 'Heading' }, { key: 'body', label: 'Highlights (one title | description per line, up to 4)', long: true }, { key: 'icon', label: 'Icon style', options: { truck: 'Truck', ruler: 'Ruler', leaf: 'Leaf', heart: 'Heart' } }, { key: 'columns', label: 'Desktop columns', number: [3, 4] }],
  recent: [{ key: 'label', label: 'Heading' }, { key: 'columns', label: 'Desktop columns', number: [2, 5] }],
  reviews: [{ key: 'label', label: 'Heading' }, { key: 'accent', label: 'Star color', color: true }],
};

function option(id: string, label: string, choices: Record<string, string>): SettingSchema {
  return { id, label, type: 'select', default: '', options: [{ value: '', label: 'Theme default' }, ...Object.entries(choices).map(([value, label]) => ({ value, label }))] };
}

function sizes(id: string, label: string, values: number[], unit: string): SettingSchema {
  return { id, label, type: 'select', default: '', options: [{ value: '', label: 'Theme default' }, ...values.map(value => ({ value, label: String(value) + unit }))] };
}

function color(id: string, label: string, fallback: string): SettingSchema {
  return { id, label, type: 'color', limit: 1, default: fallback, resettable: true };
}

function contentSettings(type: keyof typeof productInformationBlocks | keyof typeof productExtraBlocks): SettingSchema[] {
  if (type === 'options') return variantPickerSettings;
  const settings = (fields[type] ?? []).map(({ key, label, options, flag, long, number, color: isColor }): SettingSchema => {
    if (options) return option(key, label, options);
    if (flag) return { id: key, label, type: 'toggle', default: false };
    if (number) return { id: key, label, type: 'number', min: number[0], max: number[1], step: 1, resettable: true };
    if (isColor) return color(key, label, '#b95d16');
    return { id: key, label, type: long ? 'textarea' : 'text', validation: { maxLength: long ? (type === 'embed' ? 8000 : 2000) : 120 } };
  });
  if (type === 'accordion') settings.push({ id: 'source', label: 'Dynamic content source', type: 'dynamic_source', dynamicSources: ['metafield'], sourcePrefix: 'metafield.product.' });
  if (type === 'purchase') settings.push({ id: 'giftProduct', label: 'Gift card product', type: 'select', resource: 'product', default: '', options: [{ label: 'Hide gift card link', value: '' }] });
  return settings;
}

const blockAppearance = [
  sizes('width', 'Block width', [25, 50, 60, 70, 75, 80, 90, 100], '%'),
  sizes('padding', 'Inner spacing', [0, 4, 8, 12, 16, 20, 24, 32, 40], ' px'),
  option('alignment', 'Alignment', { start: 'Left', center: 'Center', end: 'Right' }),
  color('background', 'Background color', '#ffffff'),
];
const textAppearance = [
  sizes('fontSize', 'Text size', [12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72], ' px'),
  ...blockAppearance,
  color('color', 'Text color', '#222222'),
];
const iconlessBlocks = Object.entries(productInformationBlocks).map(([type, name]) => ({
  type, name, limit: 1, fixedOrder: type === 'browse', requires: type === 'rating' ? 'reviews' : undefined,
  settings: [...contentSettings(type as keyof typeof productInformationBlocks), ...textAppearance],
}));
const gallery = {
  type: 'gallery', name: 'Product gallery', limit: 1, required: true, fixedOrder: true,
  settings: [
    option('imageRatio', 'Image shape', { square: 'Square', portrait: 'Portrait', landscape: 'Landscape' }),
    option('imageFit', 'Image fit', { contain: 'Show full image', cover: 'Fill frame' }),
    ...blockAppearance,
  ],
};

export const productTemplateSchema: ThemeTemplateSchema = {
  name: 'Product template', inspectorLabel: 'Product settings', addBlockLabel: 'Add product block', addSectionLabel: 'Add product section',
  sections: [
    {
      type: 'product-information', name: 'Product layout', sectionLabel: 'Product information', limit: 1, required: true, fixedOrder: true,
      settings: [
        option('mediaWidth', 'Media width on desktop', { '45': 'Small (45%)', '55': 'Medium (55%)', '65': 'Large (65%)' }),
        option('mediaPosition', 'Media position', { left: 'Left', right: 'Right' }),
        option('mediaGallery', 'Gallery arrangement', { stacked: 'Stacked images', grid: 'Two-column media grid', bottom: 'Carousel with thumbnails below', left: 'Carousel with thumbnails on the left' }),
        option('mobile', 'Mobile media controls', { thumbnails: 'Show thumbnails', hidden: 'Hide thumbnails', dots: 'Pagination dots' }),
        option('zoom', 'Image zoom', { lightbox: 'Lightbox', hover: 'Hover zoom', none: 'None' }),
        { id: 'sticky', label: 'Sticky information on desktop', type: 'toggle', default: true },
        { id: 'paddingTop', label: 'Top padding', type: 'range', min: 0, max: 100, step: 1, default: 0, unit: 'px' },
        { id: 'paddingBottom', label: 'Bottom padding', type: 'range', min: 0, max: 100, step: 1, default: 0, unit: 'px' },
        { id: 'scheme', label: 'Color scheme', type: 'color_scheme', default: '' },
        option('width', 'Content width', { narrow: 'Narrow', wide: 'Wide', full: 'Full width' }),
        option('spacing', 'Vertical spacing', { compact: 'Compact', roomy: 'Roomy' }),
        option('alignment', 'Heading alignment', { center: 'Centered' }),
        { ...option('gallery', 'Product gallery layout', { right: 'Gallery on the right', stacked: 'Stacked' }),
          options: [{ value: '', label: 'Gallery on the left' }, { value: 'right', label: 'Gallery on the right' }, { value: 'stacked', label: 'Stacked' }] },
        { id: 'intro', label: 'Page introduction', type: 'textarea', validation: { maxLength: 500 } },
      ],
      blocks: [iconlessBlocks[0]!, gallery, ...iconlessBlocks.slice(1)],
    },
    ...Object.entries(productExtraBlocks).map(([type, name]) => ({
      type, name, limit: 1, requires: type === 'reviews' ? 'reviews' : undefined,
      settings: [...contentSettings(type as keyof typeof productExtraBlocks), ...textAppearance],
    })),
  ],
};
