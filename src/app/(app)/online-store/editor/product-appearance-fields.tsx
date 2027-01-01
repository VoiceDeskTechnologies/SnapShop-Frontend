import { X } from 'lucide-react';
import { productInspectorLabels, type ProductBlockStyle, type ProductInspectorTarget } from '@/lib/product-template';
import type { StorefrontColorScheme } from '@/lib/hyperion';
import type { PagePresentation } from '@/lib/storefront-page-layout';
import type { ThemeSource } from '@/lib/theme-sources';
import { ProductContentFields, ProductMediaFields } from './product-content-fields';
import { PageAppearanceFields } from './page-appearance-fields';

const field = 'mt-1 block w-full rounded-md border border-[#e5e1de] bg-white px-2 py-2 text-sm';

export function ProductAppearanceFields({ target, value = {}, schemes, sources, products, onChange, onClose }: {
  target: ProductInspectorTarget;
  value?: PagePresentation;
  schemes?: StorefrontColorScheme[];
  sources: ThemeSource[];
  products: { value: string; label: string }[];
  onChange: (value: PagePresentation) => void;
  onClose: () => void;
}) {
  const style = target === 'layout' ? {} : value.productStyles?.[target] ?? {};
  const gallery = target === 'gallery';

  function changeStyle(patch?: Partial<ProductBlockStyle>) {
    if (target === 'layout') return;
    const productStyles = { ...value.productStyles };
    if (patch) {
      const next = { ...style, ...patch };
      for (const key of Object.keys(next) as (keyof ProductBlockStyle)[]) {
        if (next[key] === undefined) delete next[key];
      }
      if (Object.keys(next).length) productStyles[target] = next;
      else delete productStyles[target];
    } else {
      delete productStyles[target];
    }
    onChange({ ...value, productStyles });
  }

  function size(label: string, key: 'fontSize' | 'padding' | 'width', options: number[], unit: string) {
    return <label className="block">{label}<select className={field} value={style[key] ?? ''} onChange={event => {
      changeStyle({ [key]: event.target.value === '' ? undefined : Number(event.target.value) });
    }}>
      <option value="">Theme default</option>
      {options.map(option => <option key={option} value={option}>{option}{unit}</option>)}
    </select></label>;
  }

  return <div className="space-y-4 text-xs font-medium">
    <div className="flex items-start justify-between gap-2">
      <div><p className="text-stone-500">Product template</p><h2 className="mt-1 text-base font-semibold">{productInspectorLabels[target]}</h2></div>
      <button type="button" className="rounded-md p-1 hover:bg-stone-100" aria-label="Back to sections" onClick={onClose}><X size={17}/></button>
    </div>
    {target === 'layout' ? <>
      <ProductMediaFields value={value.productMedia} change={productMedia => onChange({ ...value, productMedia })}/>
      <PageAppearanceFields value={value} schemes={schemes} catalog={false} product expanded onChange={onChange}/>
    </> : <>
      <ProductContentFields target={target} value={style} sources={sources} products={products} change={changeStyle}/>
      {gallery ? <>
        <label className="block">Image shape<select className={field} value={style.imageRatio ?? ''} onChange={event => changeStyle({ imageRatio: (event.target.value || undefined) as ProductBlockStyle['imageRatio'] })}>
          <option value="">Theme default</option><option value="square">Square</option><option value="portrait">Portrait</option><option value="landscape">Landscape</option>
        </select></label>
        <label className="block">Image fit<select className={field} value={style.imageFit ?? ''} onChange={event => changeStyle({ imageFit: (event.target.value || undefined) as ProductBlockStyle['imageFit'] })}>
          <option value="">Theme default</option><option value="contain">Show full image</option><option value="cover">Fill frame</option>
        </select></label>
      </> : size('Text size', 'fontSize', [12, 14, 16, 18, 20, 24, 28, 32, 36, 40, 48, 56, 64, 72], ' px')}
      {size('Block width', 'width', [25, 50, 60, 70, 75, 80, 90, 100], '%')}
      {size('Inner spacing', 'padding', [0, 4, 8, 12, 16, 20, 24, 32, 40], ' px')}
      <label className="block">Alignment<select className={field} value={style.alignment ?? ''} onChange={event => changeStyle({ alignment: (event.target.value || undefined) as ProductBlockStyle['alignment'] })}>
        <option value="">Theme default</option><option value="start">Left</option><option value="center">Center</option><option value="end">Right</option>
      </select></label>
      <div className="space-y-2">
        {(['color', 'background'] as const).filter(key => key !== 'color' || !gallery).map(key => <div key={key} className="flex items-center gap-2">
          <label className="flex flex-1 items-center justify-between gap-2">{key === 'color' ? 'Text color' : 'Background color'}
            <input type="color" value={style[key] ?? (key === 'color' ? '#222222' : '#ffffff')} onChange={event => changeStyle({ [key]: event.target.value })} className="h-8 w-12 cursor-pointer rounded border border-[#e5e1de] bg-white p-0.5"/>
          </label>
          {style[key] && <button type="button" className="underline" aria-label={key === 'color' ? 'Reset text color' : 'Reset background color'} onClick={() => changeStyle({ [key]: undefined })}>Reset</button>}
        </div>)}
      </div>
      <button type="button" className="underline underline-offset-4" disabled={!Object.keys(style).length} onClick={() => changeStyle()}>Reset block style</button>
    </>}
  </div>;
}
