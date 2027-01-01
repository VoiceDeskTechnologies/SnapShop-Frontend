import type { StorefrontColorScheme } from '@/lib/hyperion';
import type { PagePresentation } from '@/lib/storefront-page-layout';
import { storefrontColorPresets } from '@/lib/storefront-color-schemes';

const field = 'mt-1 block w-full rounded-md border border-[#e5e1de] bg-white px-2 py-2 text-sm';

export function PageAppearanceFields({ value = {}, schemes = [], catalog, product, expanded = false, onChange }: {
  value?: PagePresentation; schemes?: StorefrontColorScheme[]; catalog: boolean; product: boolean; expanded?: boolean; onChange: (value: PagePresentation) => void;
}) {
  const fields = <div className="space-y-3 text-xs font-medium">
      <label className="block">Color scheme<select className={field} value={value.scheme ?? ''} onChange={event => onChange({ ...value, scheme: event.target.value })}>
        <option value="">Theme default</option>
        {[...storefrontColorPresets, ...schemes].map(scheme => <option value={scheme.id} key={scheme.id}>{scheme.name}</option>)}
      </select></label>
      <label className="block">Content width<select className={field} value={value.width ?? ''} onChange={event => {
        const { width, ...rest } = value;
        onChange(event.target.value ? { ...rest, width: event.target.value as PagePresentation['width'] } : rest);
      }}>
        <option value="">Theme default</option><option value="narrow">Narrow</option><option value="wide">Wide</option><option value="full">Full width</option>
      </select></label>
      <label className="block">Vertical spacing<select className={field} value={value.spacing ?? ''} onChange={event => {
        const { spacing, ...rest } = value;
        onChange(event.target.value ? { ...rest, spacing: event.target.value as PagePresentation['spacing'] } : rest);
      }}>
        <option value="">Theme default</option><option value="compact">Compact</option><option value="roomy">Roomy</option>
      </select></label>
      <label className="flex items-center gap-2"><input type="checkbox" checked={value.alignment === 'center'} onChange={event => {
        const { alignment, ...rest } = value;
        onChange(event.target.checked ? { ...rest, alignment: 'center' } : rest);
      }}/> Center page headings</label>
      {product && <label className="block">Product gallery layout<select className={field} value={value.gallery ?? ''} onChange={event => {
        const { gallery, ...rest } = value;
        onChange(event.target.value ? { ...rest, gallery: event.target.value as PagePresentation['gallery'] } : rest);
      }}>
        <option value="">Gallery on the left</option><option value="right">Gallery on the right</option><option value="stacked">Stacked</option>
      </select></label>}
      {catalog && <label className="block">Product card style<select className={field} value={value.cards ?? ''} onChange={event => {
        const { cards, ...rest } = value;
        onChange(event.target.value ? { ...rest, cards: event.target.value as PagePresentation['cards'] } : rest);
      }}>
        <option value="">Theme default</option><option value="standard">Standard</option><option value="editorial">Editorial</option><option value="compact">Compact</option><option value="3d">3D preview</option>
      </select></label>}
      <label className="block">Page introduction<textarea className={field} value={value.intro ?? ''} maxLength={500} rows={3} onChange={event => onChange({ ...value, intro: event.target.value })}/></label>
      <button type="button" className="text-xs underline underline-offset-4" onClick={() => onChange({ productBlocks: value.productBlocks, productStyles: value.productStyles, productMedia: value.productMedia })}>Reset page design</button>
    </div>;
  return expanded ? fields : <details className="rounded-lg border border-[#e5e1de] bg-white p-3">
    <summary className="cursor-pointer text-sm font-semibold">Page design</summary>
    <div className="mt-3">{fields}</div>
  </details>;
}
