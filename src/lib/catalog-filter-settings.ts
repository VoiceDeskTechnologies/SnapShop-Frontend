export const catalogFilterKeys = ['vendor', 'type', 'category', 'availability', 'size', 'color', 'price'] as const;
export type CatalogFilterKey = (typeof catalogFilterKeys)[number];
export type CatalogFilterLayout = 'collapsible' | 'inline' | 'sidebar';
export interface CatalogFilterSettings { layout: CatalogFilterLayout; filters: CatalogFilterKey[]; showSort: boolean }
export const defaultCatalogFilterSettings: CatalogFilterSettings = {
  layout: 'collapsible',
  filters: [...catalogFilterKeys],
  showSort: true,
};

export function resolveCatalogFilterSettings(value: unknown): CatalogFilterSettings {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return defaultCatalogFilterSettings;
  const candidate = value as Partial<CatalogFilterSettings>;
  return {
    layout: candidate.layout === 'inline' || candidate.layout === 'sidebar' ? candidate.layout : 'collapsible',
    filters: Array.isArray(candidate.filters)
      ? candidate.filters.filter((key, index, values): key is CatalogFilterKey => catalogFilterKeys.includes(key as CatalogFilterKey) && values.indexOf(key) === index)
      : [...catalogFilterKeys],
    showSort: candidate.showSort !== false,
  };
}
