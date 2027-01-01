import { describe, expect, it } from 'vitest';
import { availableProductSwatches, isProductColorOption, productColorSwatch } from './product-colors';

describe('product color swatches', () => {
  it('matches compound names and exact custom hex values without guessing unknown colors', () => {
    expect(productColorSwatch('Light Steel Blue')?.color).toBe('lightsteelblue');
    expect(productColorSwatch('sage-green')?.color).toBe('#9caf88');
    expect(productColorSwatch('Lagoon (#178a8d)')).toEqual({ label: 'Lagoon', color: '#178a8d' });
    expect(productColorSwatch('#FCE')).toEqual({ label: '#FCE', color: '#FCE' });
    expect(productColorSwatch('Studio Mix')).toBeUndefined();
    expect(productColorSwatch('url(https://example.test/color)')).toBeUndefined();
  });

  it('shows each available shade once on cards, using the first in-stock variant', () => {
    expect(isProductColorOption(' Colour ')).toBe(true);
    expect(isProductColorOption('Size')).toBe(false);
    expect(availableProductSwatches([
      { id: 'sold-out-sage', available: 0, options: { Colour: 'Sage' } },
      { id: 'sage-M', available: 3, options: { Colour: 'Sage', Size: 'M' } },
      { id: 'sage-L', available: 2, options: { Colour: 'sage', Size: 'L' } },
      { id: 'sold-out-blue', available: 0, options: { Colour: 'Steel blue' } },
      { id: 'unknown', available: 2, options: { Colour: 'Studio Mix' } },
    ])).toEqual([{ label: 'Sage', color: '#9caf88', variantId: 'sage-M' }]);
  });
});
