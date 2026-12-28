import type { EditorSetting } from './setting-fields';

const range = (id: string, label: string, min: number, max: number, fallback: number, unit = 'px', step = 1): EditorSetting => ({
  id, label, type: 'range', min, max, default: fallback, unit, step,
});
const color = (id: string, label: string): EditorSetting => ({ id, label, type: 'color', limit: 1 });

export const appearanceGroups: { name: string; fields: EditorSetting[] }[] = [
  { name: 'Typography', fields: [
    { id: 'headingFont', label: 'Heading font', type: 'font_picker' },
    { id: 'bodyFont', label: 'Body font', type: 'font_picker', options: ['sans', 'serif', 'rounded', 'mono'].map((value, index) => ({ value, label: ['Sans serif', 'Serif', 'Rounded', 'Monospace'][index]! })) },
    range('bodySize', 'Body text size', 12, 20, 14),
    range('headingScale', 'Heading scale', 80, 150, 100, '%', 5),
    range('letterSpacing', 'Letter spacing', -1, 4, 0, 'px', 0.1),
    range('lineHeight', 'Body line height', 100, 200, 150, '%'),
  ] },
  { name: 'Colors', fields: [
    color('backgroundColor', 'Background'), color('textColor', 'Text'), color('accentColor', 'Accent'), color('buttonTextColor', 'Button text'),
  ] },
  { name: 'Logo and favicon', fields: [
    { id: 'mobileLogoUrl', label: 'Mobile logo', type: 'image_picker' },
    range('logoWidth', 'Logo width', 40, 300, 120),
    { id: 'faviconUrl', label: 'Favicon', type: 'image_picker' },
  ] },
  { name: 'Layout', fields: [
    range('pageWidth', 'Content width', 1000, 1600, 1280),
    range('gridGap', 'Grid spacing', 0, 64, 16),
    range('sectionSpacing', 'Section spacing', 0, 100, 0),
  ] },
  { name: 'Buttons and cards', fields: [
    { id: 'buttonStyle', label: 'Button style', type: 'select', options: ['solid', 'outline', 'pill'].map(value => ({ value, label: value })) },
    range('buttonRadius', 'Button corner radius', 0, 40, 4),
    range('buttonBorder', 'Button border width', 0, 5, 1),
    range('cardRadius', 'Card corner radius', 0, 40, 0),
    range('cardShadow', 'Card shadow opacity', 0, 100, 0, '%'),
    { id: 'cardAspectRatio', label: 'Product image ratio', type: 'select', default: 'adapt', options: [
      { value: 'adapt', label: 'Theme default' }, { value: 'portrait', label: 'Portrait' }, { value: 'square', label: 'Square' },
    ] },
    { id: 'quickAdd', label: 'Show quick add', type: 'checkbox', default: true },
    { id: 'hoverZoom', label: 'Zoom images on hover', type: 'checkbox', default: false },
  ] },
  { name: 'Search', fields: [
    { id: 'predictiveSearch', label: 'Show product suggestions while typing', type: 'checkbox' },
    { id: 'searchShowVendor', label: 'Show vendor', type: 'checkbox', visible_if: { setting: 'predictiveSearch', equals: true } },
    { id: 'searchShowPrice', label: 'Show price', type: 'checkbox', visible_if: { setting: 'predictiveSearch', equals: true } },
  ] },
  { name: 'Formatting', fields: [{ id: 'showCurrencyCode', label: 'Show currency code on section product cards', type: 'checkbox', default: false }] },
  { name: 'Custom CSS', fields: [{ id: 'customCss', label: 'Storefront custom CSS', type: 'css', validation: { maxLength: 10000 } }] },
];
