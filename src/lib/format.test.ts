import { describe, expect, it } from 'vitest';
import { formatMoney, toCents } from './format';

describe('format helpers', () => {
  it('parses prices into integer cents without float drift', () => {
    expect(toCents('19.99')).toBe(1999);
    expect(toCents('$1,250.50')).toBe(125050);
    expect(toCents('0.29')).toBe(29);
    expect(toCents('')).toBeNull();
    expect(toCents('abc')).toBeNull();
  });

  it('formats minor units in the store currency', () => {
    expect(formatMoney(2478050, 'USD')).toBe('$24,780.50');
  });
});
