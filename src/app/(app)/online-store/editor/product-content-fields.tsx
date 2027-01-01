import { Database } from 'lucide-react';
import type { ThemeSource } from '@/lib/theme-sources';
import type { ProductBlockStyle, ProductInspectorTarget, ProductMediaLayout } from '@/lib/product-template';

const control = 'mt-1 block w-full rounded-md border border-[#e5e1de] bg-white px-2 py-2 text-sm';
type Key = keyof ProductBlockStyle;
type Field = { key: Key; label: string; options?: Record<string, string>; flag?: boolean; long?: boolean; number?: [number, number]; color?: boolean };

const fields: Partial<Record<ProductInspectorTarget, Field[]>> = {
  browse: [{ key: 'mode', label: 'Destination', options: { collection: 'Collections', products: 'All products' } }],
  vendor: [{ key: 'mode', label: 'Text style', options: { uppercase: 'Uppercase', subtitle: 'Subtitle', body: 'Body' } }, { key: 'enabled', label: 'Link to vendor search', flag: true }],
  title: [{ key: 'mode', label: 'Heading tag', options: { h1: 'H1', h2: 'H2' } }, { key: 'lineHeight', label: 'Line height (%)', number: [90, 180] }],
  rating: [{ key: 'accent', label: 'Star color', color: true }, { key: 'mode', label: 'Review count format', options: { compact: '5 (1)', detailed: '5.0 ? 1 review' } }, { key: 'enabled', label: 'Hide when there are no reviews', flag: true }],
  price: [{ key: 'enabled', label: 'Show shipping and tax note', flag: true }, { key: 'mode', label: 'Sale badge', options: { sale: 'Sale', savings: 'Save percentage' } }, { key: 'accent', label: 'Compare-at price color', color: true }],
  options: [{ key: 'mode', label: 'Picker style', options: { square: 'Square buttons', select: 'Dropdown', pills: 'Pill buttons' } }, { key: 'swatches', label: 'Color choices', options: { text: 'Text', color: 'Circular color swatches', image: 'Variant images' } }, { key: 'unavailable', label: 'Sold-out options', options: { cross: 'Cross out', hide: 'Hide' } }],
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

export function ProductContentFields({ target, value, sources, products, change }: {
  target: ProductInspectorTarget; value: ProductBlockStyle; sources: ThemeSource[];
  products: { value: string; label: string }[];
  change: (patch: Partial<ProductBlockStyle>) => void;
}) {
  return <>
    {fields[target]?.map(({ key, label, options, flag, long, number, color }) => {
      const current = value[key];
      if (flag) return <label key={key} className="flex items-center gap-2">
        <input type="checkbox" checked={current === true} onChange={event => change({ [key]: event.target.checked })}/>{label}
      </label>;
      if (options) return <label key={key} className="block">{label}<select className={control} value={String(current ?? '')} onChange={event => change({ [key]: event.target.value || undefined })}>
        <option value="">Theme default</option>{Object.entries(options).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
      </select></label>;
      if (number) return <label key={key} className="block">{label}<input type="number" min={number[0]} max={number[1]} className={control}
        value={String(current ?? '')} placeholder="Theme default" onChange={event => {
          const next = event.target.valueAsNumber;
          if (!event.target.value || (Number.isInteger(next) && next >= number[0] && next <= number[1])) change({ [key]: event.target.value ? next : undefined });
        }}/></label>;
      return <label key={key} className="block">{label}
        {long ? <textarea className={control} rows={4} maxLength={key === 'body' && target === 'embed' ? 8000 : 2000} value={String(current ?? '')} onChange={event => change({ [key]: event.target.value || undefined })}/>
          : <input type={color ? 'color' : 'text'} className={control} maxLength={120} value={String(current ?? (color ? '#b95d16' : ''))} onChange={event => change({ [key]: event.target.value || undefined })}/>}
      </label>;
    })}
    {target === 'purchase' && <label className="block">Gift card product
      <select className={control} value={value.giftProduct ?? ''} onChange={event => change({ giftProduct: event.target.value || undefined })}>
        <option value="">Hide gift card link</option>{products.map(product => <option key={product.value} value={product.value}>{product.label}</option>)}
      </select>
    </label>}
    {target === 'accordion' && <label className="block"><span className="flex items-center gap-1"><Database size={13}/> Dynamic content source</span>
      <select className={control} value={value.source ?? ''} onChange={event => change({ source: event.target.value || undefined })}>
        <option value="">Use fallback content</option>
        {sources.filter(source => source.id.startsWith('metafield.product.') && (source.types.includes('text') || source.types.includes('textarea'))).map(source => <option key={source.id} value={source.id}>{source.label}</option>)}
      </select>
    </label>}
  </>;
}

const mediaChoices = {
  width: ['Media width on desktop', { '45': 'Small (45%)', '55': 'Medium (55%)', '65': 'Large (65%)' }],
  position: ['Media position', { left: 'Left', right: 'Right' }],
  gallery: ['Gallery arrangement', { stacked: 'Stacked images', grid: 'Two-column media grid', bottom: 'Carousel with thumbnails below', left: 'Carousel with thumbnails on the left' }],
  mobile: ['Mobile media controls', { thumbnails: 'Show thumbnails', hidden: 'Hide thumbnails', dots: 'Pagination dots' }],
  zoom: ['Image zoom', { lightbox: 'Lightbox', hover: 'Hover zoom', none: 'None' }],
} as const;

export function ProductMediaFields({ value = {}, change }: { value?: ProductMediaLayout; change: (value: ProductMediaLayout) => void }) {
  return <>
    {Object.entries(mediaChoices).map(([id, [label, options]]) => {
      const key = id as keyof typeof mediaChoices;
      return <label key={key} className="block">{label}<select className={control} value={value[key] ?? ''} onChange={event => change({ ...value, [key]: event.target.value || undefined })}>
        <option value="">Theme default</option>{Object.entries(options).map(([id, text]) => <option key={id} value={id}>{text}</option>)}
      </select></label>;
    })}
    <label className="flex items-center gap-2"><input type="checkbox" checked={value.sticky !== false} onChange={event => change({ ...value, sticky: event.target.checked })}/> Sticky information on desktop</label>
    {(['paddingTop', 'paddingBottom'] as const).map(key => <label key={key} className="block">{key === 'paddingTop' ? 'Top padding' : 'Bottom padding'} <output>{value[key] ?? 0} px</output>
      <input className="block w-full accent-[#e17f62]" type="range" min={0} max={100} value={value[key] ?? 0} onChange={event => change({ ...value, [key]: Number(event.target.value) })}/>
    </label>)}
  </>;
}
