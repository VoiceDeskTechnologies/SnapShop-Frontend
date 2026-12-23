import { describe, expect, it } from 'vitest';
import { buildStorefrontBagProducts } from './storefront-bag';

describe('buildStorefrontBagProducts', () => {
  it('maps database variants to distinct shared cart items with their own prices and inventory', () => {
    const products = buildStorefrontBagProducts('shop-demo', [{
      handle: 'field-jacket', title: 'Field jacket', price_cents: '5000', variants: [
        { id: '11111111-1111-4111-8111-111111111111', title: 'Small / Olive', price_cents: '5000', available: 2 },
        { id: '22222222-2222-4222-8222-222222222222', title: 'Medium / Black', price_cents: '5500', available: 0 },
      ],
    }]);
    expect(products).toHaveLength(3);
    expect(products[1]).toMatchObject({ id: 'field-jacket::11111111-1111-4111-8111-111111111111', variantTitle: 'Small / Olive', priceCents: 5000, available: 2 });
    expect(products[2]?.available).toBe(0);
    expect(products[0]?.legacy).toBe(true);
  });
});
