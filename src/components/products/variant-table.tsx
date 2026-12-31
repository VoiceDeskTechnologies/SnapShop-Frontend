'use client';

import { useState, type ReactNode } from 'react';
import { ChevronDown, Search, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/ui';

export type Variant = {
  id?: string;
  title: string;
  sku: string;
  barcode: string;
  price: string;
  compareAt: string;
  cost: string;
  weight: string;
  options: Record<string, string>;
  quantity: string;
  imageId?: string | null;
  imageAlt?: string | null;
};

const field = 'w-full min-w-0 rounded-md border border-gray-300 bg-white px-2 py-1.5 text-[13px]';
const primaryFields = [
  { key: 'price', label: 'price', type: 'number', step: '0.01' },
  { key: 'quantity', label: 'quantity', type: 'number', step: '1' },
  { key: 'sku', label: 'SKU', type: 'text' },
  { key: 'barcode', label: 'barcode', type: 'text' },
] as const;
const secondaryFields = [
  { key: 'compareAt', label: 'compare-at price', step: '0.01' },
  { key: 'cost', label: 'cost per item', step: '0.01' },
  { key: 'weight', label: 'weight in grams', step: '1' },
] as const;

export function VariantTable({ variants, currency, onChange, onBulkChange, onRemove, renderImage }: {
  variants: Variant[];
  currency: string;
  onChange: (index: number, patch: Partial<Variant>) => void;
  onBulkChange: (indexes: number[], patch: Partial<Variant>) => void;
  onRemove: (indexes: number[]) => void;
  renderImage: (variant: Variant) => ReactNode;
}) {
  const options = [...new Set(variants.flatMap(variant => Object.keys(variant.options)))];
  const [groupBy, setGroupBy] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [collapsed, setCollapsed] = useState<string[]>([]);
  const [selected, setSelected] = useState<number[]>([]);
  const [bulk, setBulk] = useState(false);
  const [bulkField, setBulkField] = useState<'price' | 'quantity'>('price');
  const [bulkValue, setBulkValue] = useState('');
  const [feedback, setFeedback] = useState('');
  const groupOption = groupBy === null ? options[0] ?? '' : options.includes(groupBy) ? groupBy : '';
  const term = query.trim().toLowerCase();
  const rows = variants.map((variant, index) => ({ variant, index })).filter(({ variant }) =>
    [variant.title, variant.sku, variant.barcode, ...Object.values(variant.options)].some(value => value.toLowerCase().includes(term)));
  const indexes = rows.map(row => row.index);
  const groups = new Map<string, typeof rows>();
  for (const row of rows) {
    const name = groupOption ? row.variant.options[groupOption] || 'Unassigned' : '';
    const group = groups.get(name) ?? [];
    group.push(row);
    groups.set(name, group);
  }
  const visibleSelection = selected.filter(index => indexes.includes(index));
  const canDelete = visibleSelection.length > 0 && visibleSelection.length < variants.length;
  const bulkNumber = Number(bulkValue);
  const canApply = visibleSelection.length > 0 && bulkValue !== '' && Number.isFinite(bulkNumber)
    && bulkNumber >= 0 && (bulkField === 'quantity' ? Number.isInteger(bulkNumber) : /^\d+(\.\d{0,2})?$/.test(bulkValue));

  function toggleRows(ids: number[]) {
    setSelected(current => ids.every(id => current.includes(id))
      ? current.filter(id => !ids.includes(id))
      : [...new Set([...current, ...ids])]);
  }

  function removeRows(indexes: number[]) {
    if (!indexes.length || indexes.length >= variants.length) return;
    onRemove(indexes);
    setSelected([]);
    setBulk(false);
    setFeedback(`Removed ${indexes.length} ${indexes.length === 1 ? 'variant' : 'variants'} from the editor.`);
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-2 border-y border-gray-200 bg-[#faf9fb] px-3 py-2.5">
        {options.length > 0 && <label className="flex items-center gap-1.5 text-xs text-gray-700">Group by
          <select value={groupOption} onChange={event => { setGroupBy(event.target.value); setCollapsed([]); }}
            className="rounded-md border border-gray-300 bg-white px-2 py-1.5 text-[13px]">
            <option value="">None</option>
            {options.map(option => <option key={option}>{option}</option>)}
          </select>
        </label>}
        <label className="flex min-w-32 flex-1 items-center gap-2 rounded-md border border-gray-300 bg-white px-2 focus-within:ring-2 focus-within:ring-brand-500/40">
          <Search size={14} aria-hidden="true" className="text-gray-500" />
          <input type="search" aria-label="Search variants" placeholder="Search variants" value={query} onChange={event => setQuery(event.target.value)}
            className="min-w-0 flex-1 border-0 bg-transparent py-1.5 text-[13px] !outline-none !ring-0 !shadow-none" />
        </label>
        {variants.length > 1 && <Button type="button" variant="secondary" disabled={!visibleSelection.length} aria-expanded={bulk} onClick={() => { setBulk(value => !value); setFeedback(''); }}>Bulk edit</Button>}
      </div>
      {visibleSelection.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-200 bg-white px-3 py-2">
          <p className="text-xs font-medium text-gray-700" role="status">
            {visibleSelection.length} selected
            {!canDelete && <span className="ml-2 font-normal">Keep at least one variant.</span>}
          </p>
          <Button type="button" variant="danger" disabled={!canDelete} onClick={() => removeRows(visibleSelection)}>
            <Trash2 size={16} aria-hidden="true" /> Delete selected
          </Button>
        </div>
      )}
      {bulk && visibleSelection.length > 0 && (
        <div className="flex flex-wrap items-end gap-2 border-b border-gray-200 px-3 py-2.5">
          <label className="space-y-1 text-xs">Field
            <select className={field} value={bulkField} onChange={event => setBulkField(event.target.value as typeof bulkField)}>
              <option value="price">Price</option><option value="quantity">Available quantity</option>
            </select>
          </label>
          <label className="space-y-1 text-xs">New value
            <input type="number" min={0} step={bulkField === 'price' ? '.01' : '1'} value={bulkValue} onChange={event => setBulkValue(event.target.value)}
              className={field} />
          </label>
          <Button type="button" disabled={!canApply} onClick={() => {
            onBulkChange(visibleSelection, { [bulkField]: bulkValue });
            setFeedback(`Updated ${visibleSelection.length} ${visibleSelection.length === 1 ? "variant" : "variants"}.`);
            setBulk(false);
          }}>Apply to {visibleSelection.length}</Button>
        </div>
      )}
      {feedback && <p role="status" className="border-b border-gray-200 px-3 py-2 text-xs text-gray-700">{feedback}</p>}
      <div tabIndex={0} role="region" aria-label="Variant details" className="overflow-x-auto overscroll-x-contain">
        <table className="w-full min-w-[590px] table-fixed text-left text-[13px]">
          <thead className="border-b border-gray-200 bg-[#f4f3f6] text-xs text-gray-600">
            <tr>
              <th scope="col" className="w-9 px-2 py-2.5">
                <input type="checkbox" aria-label="Select visible variants" checked={indexes.length > 0 && indexes.every(index => selected.includes(index))}
                  disabled={!indexes.length} onChange={() => toggleRows(indexes)} className="accent-[#a74f35]" />
              </th>
              <th scope="col" className="w-[37%] px-2 py-2.5 font-medium">Variant</th>
              <th scope="col" className="px-2 py-2.5 font-medium">Price <span className="text-[10px]">({currency})</span></th>
              <th scope="col" className="px-2 py-2.5 font-medium">Available</th>
              <th scope="col" className="px-2 py-2.5 font-medium">SKU</th>
              <th scope="col" className="px-2 py-2.5 font-medium">Barcode</th>
            </tr>
          </thead>
          {[...groups].map(([group, items]) => {
            const groupIndexes = items.map(item => item.index);
            const expanded = !collapsed.includes(group);
            const quantity = items.reduce((sum, item) => sum + (Number(item.variant.quantity) || 0), 0);
            return (
              <tbody key={group} className="divide-y divide-gray-200 border-b border-gray-200 last:border-b-0">
                {group && <tr className="bg-[#f8f7fa]">
                  <td className="px-2 py-2"><input type="checkbox" aria-label={`Select ${group} variants`} checked={groupIndexes.every(index => selected.includes(index))}
                    onChange={() => toggleRows(groupIndexes)} className="accent-[#a74f35]" /></td>
                  <th scope="rowgroup" colSpan={5} className="p-0 font-medium">
                    <button type="button" aria-expanded={expanded} onClick={() => setCollapsed(current => expanded ? [...current, group] : current.filter(item => item !== group))}
                      className="flex min-h-10 w-full items-center justify-between gap-2 px-2 text-left hover:bg-[#eeecf1]">
                      <span>{group} <span className="ml-1 text-xs font-normal text-gray-600">{items.length} {items.length === 1 ? 'variant' : 'variants'}</span></span>
                      <span className="flex items-center gap-2 text-xs text-gray-600">{quantity} available <ChevronDown size={15} className={expanded ? 'rotate-180' : ''} aria-hidden="true" /></span>
                    </button>
                  </th>
                </tr>}
                {expanded && items.map(({ variant, index }) => (
                  <tr key={variant.id ?? index} className="align-top hover:bg-[#fffaf8]">
                    <td className="px-2 pt-4"><input type="checkbox" aria-label={`Select ${variant.title}`} checked={selected.includes(index)} onChange={() => toggleRows([index])} className="accent-[#a74f35]" /></td>
                    <th scope="row" className="px-2 py-2 text-left font-medium">
                      <div className="flex items-center gap-2">{renderImage(variant)}<span>{variant.title || 'Default'}</span></div>
                      <details className="mt-1 font-normal">
                        <summary className="cursor-pointer text-xs text-gray-600">More fields</summary>
                        <div className="mt-2 grid gap-2">
                          {secondaryFields.map(({ key, label, step }) => <label key={key} className="text-xs">{label.charAt(0).toUpperCase() + label.slice(1)}
                            <input aria-label={`${variant.title} ${label}`} type="number" min={0} step={step} value={variant[key]}
                              onChange={event => onChange(index, { [key]: event.target.value })} className={field} />
                          </label>)}
                          <label className="text-xs">Image alt text
                            <input aria-label={`${variant.title} image alt text`} value={variant.imageAlt ?? ''} maxLength={160}
                              onChange={event => onChange(index, { imageAlt: event.target.value })} className={field} />
                          </label>
                          {variants.length > 1 && <button type="button" onClick={() => removeRows([index])}
                            className="inline-flex min-h-8 items-center gap-1 text-xs text-red-700"><Trash2 size={13} aria-hidden="true" /> Remove variant</button>}
                        </div>
                      </details>
                    </th>
                    {primaryFields.map(({ key, label, type, ...attributes }) => (
                      <td key={key} className="px-1.5 py-2.5">
                        <input aria-label={`${variant.title} ${label}`} type={type} min={type === 'number' ? 0 : undefined} {...attributes}
                          value={variant[key]} onChange={event => onChange(index, { [key]: event.target.value })} className={field} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            );
          })}
        </table>
        {!rows.length && <p className="p-4 text-sm text-gray-600">No variants match your search.</p>}
      </div>
    </>
  );
}
