import { describe, expect, it } from 'vitest';
import { createIntegratedThemeSections } from './storefront-sections';

describe('adapted theme section presets', () => {
  it('creates a clean Haven editorial home layout', () => {
    const sections = createIntegratedThemeSections('haven', 'My store', 'My description');
    expect(sections.map((section) => section.type)).toEqual([
      'header', 'hero', 'collection-list', 'rich-text', 'featured-products', 'image-text', 'footer',
    ]);
    expect(sections.find((section) => section.type === 'hero')?.settings).toMatchObject({ heading: 'My store', imageUrl: '' });
    expect(sections.find((section) => section.type === 'image-text')?.settings.text).toBe('');
  });

  it('creates a clean Freshmarket food layout with empty merchant story imagery', () => {
    const sections = createIntegratedThemeSections('freshmarket', 'My market', 'My description');
    expect(sections.map((section) => section.type)).toEqual([
      'header', 'hero', 'rich-text', 'collection-list', 'featured-products', 'image-text', 'footer',
    ]);
    expect(sections.find((section) => section.type === 'hero')?.settings).toMatchObject({ heading: 'My market', imageUrl: '' });
    expect(sections.find((section) => section.type === 'image-text')?.settings.imageUrl).toBe('');
    expect(JSON.stringify(sections)).not.toMatch(/recipe|testimonial|demo product/i);
  });
});
