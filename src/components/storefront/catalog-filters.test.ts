import { describe, expect, it } from 'vitest';
import { filterCatalogProducts } from './catalog-filters';

const products = [
  { handle: 'linen-shirt', title: 'Linen shirt', vendor: 'Aster', product_type: 'physical', tags: ['Apparel'], priceCents: 5000, variants: [{ options: { Size: 'M', Color: 'Blue' }, available: 4 }] },
  { handle: 'digital-guide', title: 'Digital guide', vendor: 'Studio', product_type: 'digital', tags: ['Guides'], priceCents: 1200, variants: [{ options: { Format: 'PDF' }, available: 999 }] },
  { handle: 'wool-coat', title: 'Wool coat', vendor: 'Aster', product_type: 'physical', tags: ['Apparel'], priceCents: 18000, variants: [{ options: { Size: 'M', Color: 'Black' }, available: 0 }] },
];

describe('filterCatalogProducts', () => {
  it('filters using actual vendor, type, tag, variant, availability and price data', () => {
    const result = filterCatalogProducts(products, { vendor: 'Aster', type: 'physical', category: 'Apparel', size: 'M', color: 'Blue', availability: 'in-stock', minPrice: '20', maxPrice: '60' });
    expect(result.total).toBe(1);
    expect(result.items[0]?.handle).toBe('linen-shirt');
  });

  it('sorts prices and paginates without inventing products', () => {
    const result = filterCatalogProducts(products, { sort: 'price-desc', page: '2' });
    expect(result.total).toBe(3);
    expect(result.pages).toBe(1);
    expect(result.items.map((product) => product.handle)).toEqual(['wool-coat', 'linen-shirt', 'digital-guide']);
  });
});
