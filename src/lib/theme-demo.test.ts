import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { changeDemoQuantity, ORIGIN_PRODUCTS, searchDemoProducts } from './theme-demo';

describe('isolated theme demo', () => {
  it('searches demo product names and descriptions without using merchant data', () => {
    expect(searchDemoProducts(ORIGIN_PRODUCTS, '  LINEN ').map((product) => product.id)).toEqual(['linen-throw']);
    expect(searchDemoProducts(ORIGIN_PRODUCTS, 'sculptural').map((product) => product.id)).toEqual(['stoneware-vase']);
    expect(searchDemoProducts(ORIGIN_PRODUCTS, 'missing')).toEqual([]);
  });

  it('adjusts cart quantities without mutating the previous state or keeping zero quantities', () => {
    const original = { 'linen-throw': 1 };
    const increased = changeDemoQuantity(original, 'linen-throw', 1);
    expect(original['linen-throw']).toBe(1);
    expect(increased['linen-throw']).toBe(2);
    expect(changeDemoQuantity(increased, 'linen-throw', -2)).toEqual({});
    expect(changeDemoQuantity({}, 'linen-throw', -1)).toEqual({});
  });

  it('uses a distinct, readable WebP photograph for each sample product', () => {
    const images = ORIGIN_PRODUCTS.map((product) => readFileSync(new URL(`../../public${product.image}`, import.meta.url)));
    for (const image of images) {
      expect(image.subarray(0, 4).toString()).toBe('RIFF');
      expect(image.subarray(8, 12).toString()).toBe('WEBP');
    }
    expect(new Set(images.map((image) => createHash('sha256').update(image).digest('hex'))).size).toBe(ORIGIN_PRODUCTS.length);
  });
});
