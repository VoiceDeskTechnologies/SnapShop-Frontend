import { availableProductSwatches, type ProductSwatch } from '@/lib/product-colors';

export function ProductSwatchButton({ swatch, selected, disabled, choose }: {
  swatch: ProductSwatch; selected?: boolean; disabled?: boolean; choose: () => void;
}) {
  return <button type="button" className="ssc-swatch-control" title={swatch.label} aria-label={swatch.label}
    aria-pressed={selected} disabled={disabled} onClick={choose}>
    <span className="ssc-swatch-circle" style={{ backgroundColor: swatch.color }} aria-hidden="true"/>
  </button>;
}

export function CatalogColorSwatches({ title, variants, choose }: {
  title: string; variants?: Parameters<typeof availableProductSwatches>[0]; choose?: (variantId: string) => void;
}) {
  const swatches = availableProductSwatches(variants);
  if (!swatches.length) return null;
  return <div className="ssc-catalog-swatches" role="group" aria-label={title + ' colors'}>
    {swatches.map(swatch => choose ? <ProductSwatchButton key={swatch.variantId} swatch={swatch} choose={() => choose(swatch.variantId)}/>
      : <span key={swatch.variantId} className="ssc-swatch-circle" role="img" aria-label={swatch.label} title={swatch.label} style={{ backgroundColor: swatch.color }}/>)}
  </div>;
}
