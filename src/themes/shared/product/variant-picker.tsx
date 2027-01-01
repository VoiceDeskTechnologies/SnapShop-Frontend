import Image from 'next/image';
import { isProductColorOption, productColorSwatch } from '@/lib/product-colors';
import type { ProductBlockStyle } from '@/lib/product-template';
import { ProductSwatchButton } from '@/components/storefront/product-color-swatches';
import type { StorefrontVariant } from './product-detail-client';

export { variantPickerSettings } from './variant-picker-schema';

export function VariantPicker({ variants, optionNames, selectedOptions, onSelect, productImages, style }: {
  variants: StorefrontVariant[];
  optionNames: string[];
  selectedOptions: Record<string, string>;
  onSelect: (name: string, value: string) => void;
  productImages: string;
  style?: ProductBlockStyle;
}) {
  const optionValue = (variant: StorefrontVariant, name: string) => name === 'Variant' ? variant.title : variant.options?.[name];
  const isOptionAvailable = (name: string, value: string) =>
    variants.some(variant => variant.available > 0 && optionValue(variant, name) === value);

  return optionNames.map(name => {
    const values = Array.from(new Set(variants.map((variant) => optionValue(variant, name)).filter((value): value is string => Boolean(value))));
    const choices = style?.unavailable === 'hide' ? values.filter(value => isOptionAvailable(name, value)) : values;
    if (!choices.length) return null;
    const showSwatches = style?.swatches === 'color' && isProductColorOption(name);
    const selectedValue = selectedOptions[name];
    const selectedLabel = showSwatches && selectedValue ? productColorSwatch(selectedValue)?.label ?? selectedValue : selectedValue;
    const dropdown = style?.mode === 'select' && !(showSwatches && choices.some(productColorSwatch));
    return <fieldset key={name} className="ssc-pdp-options" data-picker-style={style?.mode}><legend>{name}<span>{selectedLabel ? ': ' + selectedLabel : ''}</span></legend>
      {dropdown ? <select aria-label={name} value={selectedOptions[name] ?? ''} className="rounded-lg border border-current/25 bg-transparent px-3 py-2" onChange={event => onSelect(name, event.target.value)}>
        {choices.map(value => <option key={value} value={value} disabled={!isOptionAvailable(name, value)}>{value}{!isOptionAvailable(name, value) ? ' (sold out)' : ''}</option>)}
      </select> : <div>{choices.map(value => {
        const image = style?.swatches === 'image' && variants.find(variant => optionValue(variant, name) === value && variant.image_id)?.image_id;
        const swatch = showSwatches && productColorSwatch(value);
        const disabled = !isOptionAvailable(name, value);
        const choose = () => onSelect(name, value);
        if (swatch) return <ProductSwatchButton key={value} swatch={swatch} selected={selectedValue === value} disabled={disabled} choose={choose}/>;
        return <button key={value} type="button" data-sold-out={disabled || undefined} disabled={disabled} aria-label={value} title={value} aria-pressed={selectedValue === value} onClick={choose}>
          {image ? <Image src={productImages + '/' + encodeURIComponent(image)} alt="" width={28} height={28} unoptimized className="inline-block size-7 rounded-full object-cover"/>
            : value}
        </button>;
      })}</div>}
    </fieldset>;
  });
}
