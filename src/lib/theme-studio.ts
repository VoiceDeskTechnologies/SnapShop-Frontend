import type { ThemeLocaleStrings, ThemeStudio } from '@snapshop/theme-contract';
import type { ThemeSource } from './theme-sources';

export const defaultThemeStudio: ThemeStudio = {
  templates: [], assignments: { product: {}, collection: {} }, metafields: [], translations: {}, blogs: [],
};

export const themeStringLabels: Record<keyof ThemeLocaleStrings, string> = {
  searchPlaceholder: 'Search products', viewAll: 'View all', quickAdd: 'Quick add',
  soldOut: 'Sold out', newsletterEmail: 'Email address', newsletterSubscribe: 'Subscribe',
};

const inputTypes: Record<ThemeStudio['metafields'][number]['type'], string[]> = {
  text: ['text', 'textarea', 'richtext', 'inline_richtext'], number: ['number', 'range'],
  boolean: ['checkbox'], image: ['image', 'image_picker'], color: ['color'], url: ['url'],
};

export function storefrontMetafieldSources(studio: ThemeStudio): ThemeSource[] {
  return studio.metafields.map(field => ({
    id: `metafield.${field.resource}.${field.key}`, label: field.name + ' (' + field.resource + ')',
    group: 'metafield', types: inputTypes[field.type],
  }));
}

export function storefrontMetafieldValues(studio: ThemeStudio | undefined, context: Partial<Record<ThemeStudio['metafields'][number]['resource'], string>>) {
  return Object.fromEntries((studio?.metafields ?? []).flatMap(field => {
    const handle = field.resource === 'store' ? 'store' : context[field.resource];
    if (!handle || !Object.hasOwn(field.values, handle)) return [];
    return [[`metafield.${field.resource}.${field.key}`, field.values[handle]!]];
  }));
}

export function storefrontThemeStrings(translations: ThemeStudio['translations'] | undefined, locale: string) {
  const language = locale.split('-')[0]!;
  return { ...themeStringLabels, ...translations?.[language], ...translations?.[locale] };
}

export function commerceTemplateKey(studio: ThemeStudio | undefined, type: 'product' | 'collection' | 'cart', position: 'before' | 'after', handle?: string) {
  const assignment = type !== 'cart' && handle ? studio?.assignments[type][handle] : undefined;
  return assignment ? `${type}:custom:${assignment}:${position}` : `${type}:${position}`;
}
