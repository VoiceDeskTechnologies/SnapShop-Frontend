import Link from 'next/link';
import { defaultCatalogFilterSettings, type CatalogFilterKey, type CatalogFilterSettings } from '@/lib/catalog-filter-settings';

export interface FilterableProduct {
  handle: string; title: string; vendor?: string | null; product_type?: string; tags?: string[];
  priceCents: number | null; variants?: { options: Record<string, string>; available: number }[];
}

export function filterCatalogProducts<T extends FilterableProduct>(items: T[], params: Record<string, string | undefined>) {
  const q = params.q?.trim().toLowerCase() ?? '';
  const min = params.minPrice ? Math.max(0, Number(params.minPrice) * 100) : null;
  const max = params.maxPrice ? Math.max(0, Number(params.maxPrice) * 100) : null;
  const filtered = items.filter((item) => {
    if (q && !`${item.title} ${item.vendor ?? ''} ${(item.tags ?? []).join(' ')}`.toLowerCase().includes(q)) return false;
    if (params.vendor && item.vendor !== params.vendor) return false;
    if (params.type && item.product_type !== params.type) return false;
    if (params.tag && !(item.tags ?? []).some((tag) => tag.toLowerCase() === params.tag!.toLowerCase())) return false;
    if (params.category && !(item.tags ?? []).some((tag) => tag.toLowerCase() === params.category!.toLowerCase())) return false;
    if (params.availability === 'in-stock' && !(item.variants ?? []).some((variant) => variant.available > 0)) return false;
    if (params.availability === 'sold-out' && (item.variants ?? []).some((variant) => variant.available > 0)) return false;
    const optionValues = (key: string) => (item.variants ?? []).some((variant) => Object.entries(variant.options ?? {}).some(([name, value]) => name.toLowerCase() === key && value.toLowerCase() === params[key]?.toLowerCase()));
    if (params.size && !optionValues('size')) return false;
    if (params.color && !optionValues('color')) return false;
    if (min !== null && (item.priceCents === null || item.priceCents < min)) return false;
    if (max !== null && (item.priceCents === null || item.priceCents > max)) return false;
    return true;
  });
  const sort = params.sort ?? 'featured';
  filtered.sort((a, b) => sort === 'price-asc' ? (a.priceCents ?? Infinity) - (b.priceCents ?? Infinity)
    : sort === 'price-desc' ? (b.priceCents ?? -Infinity) - (a.priceCents ?? -Infinity)
      : sort === 'title' ? a.title.localeCompare(b.title) : 0);
  const requestedPage = /^\d+$/.test(params.page ?? '') ? Number(params.page) : 1;
  const pageSize = 24;
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const page = Math.min(Math.max(requestedPage, 1), pages);
  return { items: filtered.slice((page - 1) * pageSize, page * pageSize), total: filtered.length, page, pages };
}

export function CatalogFilters({ items, action, values = {}, settings = defaultCatalogFilterSettings }: { items: FilterableProduct[]; action: string; values?: Record<string, string | undefined>; settings?: CatalogFilterSettings }) {
  const vendors = Array.from(new Set(items.map((item) => item.vendor).filter((value): value is string => Boolean(value)))).sort();
  const allTags = Array.from(new Set(items.flatMap((item) => item.tags ?? []))).sort();
  const optionValues = (wanted: string) => Array.from(new Set(items.flatMap((item) => (item.variants ?? []).flatMap((variant) => Object.entries(variant.options ?? {}).filter(([key]) => key.toLowerCase() === wanted).map(([, value]) => value))))).sort();
  const field = 'rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm';
  const labelClass = 'text-xs font-medium';
  const select = (name: string, label: string, first: string, options: string[], selected?: string) => <label key={name} className={labelClass}>{label}<select name={name} defaultValue={selected ?? ''} className={`${field} mt-1 block w-full`}><option value="">{first}</option>{options.map((item) => <option key={item}>{item}</option>)}</select></label>;
  const renderFilter = (key: CatalogFilterKey) => {
    if (key === 'vendor') return vendors.length ? select('vendor', 'Brand', 'All brands', vendors, values.vendor) : null;
    if (key === 'type') return select('type', 'Product type', 'All types', ['physical', 'digital'], values.type);
    if (key === 'category') return allTags.length ? select('category', 'Category', 'All categories', allTags, values.category) : null;
    if (key === 'availability') return select('availability', 'Availability', 'All products', ['in-stock', 'sold-out'], values.availability);
    if (key === 'size') return optionValues('size').length ? select('size', 'Size', 'All sizes', optionValues('size'), values.size) : null;
    if (key === 'color') return optionValues('color').length ? select('color', 'Color', 'All colors', optionValues('color'), values.color) : null;
    return <div key="price" className="grid grid-cols-2 gap-2"><label className={labelClass}>Min price<input type="number" name="minPrice" min="0" step="0.01" defaultValue={values.minPrice} placeholder="0.00" className={`${field} mt-1 block w-full`} /></label><label className={labelClass}>Max price<input type="number" name="maxPrice" min="0" step="0.01" defaultValue={values.maxPrice} placeholder="Any" className={`${field} mt-1 block w-full`} /></label></div>;
  };
  const controls = <form action={action} className={`ssc-catalog-filter-form ${settings.layout === 'sidebar' ? 'is-sidebar' : ''}`}>
      {values.q && <input type="hidden" name="q" value={values.q} />}
      {values.tag && <input type="hidden" name="tag" value={values.tag} />}
      {settings.filters.map((key) => renderFilter(key))}
      {settings.showSort && <label key="sort" className={labelClass}>Sort by<select name="sort" defaultValue={values.sort ?? 'featured'} className={`${field} mt-1 block w-full`}><option value="featured">Featured</option><option value="price-asc">Price: low to high</option><option value="price-desc">Price: high to low</option><option value="title">Name</option></select></label>}
      <div className="flex items-end gap-3"><button className="rounded-lg bg-gray-900 px-4 py-2 text-sm font-medium text-white">Apply filters</button><Link href={action} className="pb-2 text-sm text-gray-600 underline">Clear</Link></div>
    </form>;
  return settings.layout === 'collapsible'
    ? <details className="ssc-catalog-filters mb-5 rounded-xl border border-gray-200 bg-white p-4"><summary className="cursor-pointer list-none font-semibold">Filter & sort <span className="ml-2 text-xs font-normal text-gray-500">Choose options</span></summary><div className="mt-4">{controls}</div></details>
    : <aside className={`ssc-catalog-filters ssc-catalog-filters-${settings.layout} mb-5 rounded-xl border border-gray-200 bg-white p-4`}><h2 className="mb-4 text-sm font-semibold">Filter & sort</h2>{controls}</aside>;
}
