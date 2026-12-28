type SettingRecord = Record<string, string | number | boolean>;

export type ThemeSource = { id: string; label: string; group: string; types: string[] };
const textTypes = ['text', 'textarea', 'inline_richtext', 'richtext'];
export const themeSources: ThemeSource[] = [
  { id: 'store.name', label: 'Store name', group: 'store', types: textTypes },
  { id: 'product.title', label: 'Product title', group: 'product', types: textTypes },
  { id: 'product.image', label: 'Product image', group: 'product', types: ['image_picker', 'url'] },
  { id: 'product.price', label: 'Product price in minor units', group: 'product', types: ['number', 'range'] },
  { id: 'collection.title', label: 'Collection title', group: 'collection', types: textTypes },
  { id: 'page.title', label: 'Page title', group: 'page', types: textTypes },
];

export function bindingKey(id: string) {
  return 'source:' + id;
}

export function resolveThemeSources(settings: SettingRecord, context: SettingRecord): SettingRecord {
  let resolved = settings;
  for (const [key, source] of Object.entries(settings)) {
    if (!key.startsWith('source:') || typeof source !== 'string' || !Object.hasOwn(context, source)) continue;
    const value = context[source];
    if (value === undefined || value === '') continue;
    if (resolved === settings) resolved = { ...settings };
    resolved[key.slice(7)] = value;
  }
  return resolved;
}
