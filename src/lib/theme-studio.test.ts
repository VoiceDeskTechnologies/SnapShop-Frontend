import { describe, expect, it } from 'vitest';
import { ThemeConfigurationSchema, ThemeStudioSchema, resolveCommerceSlot } from '@snapshop/theme-contract';
import { commerceTemplateKey, defaultThemeStudio, storefrontMetafieldSources, storefrontMetafieldValues, storefrontThemeStrings } from './theme-studio';
import { resolveThemeSources } from './theme-sources';

describe('published theme content', () => {
  it('resolves a named commerce template only for a matching assignment', () => {
    const studio = ThemeStudioSchema.parse({
      templates: [{ id: 'editorial', type: 'product', name: 'Editorial' }],
      assignments: { product: { 'blue-coat': 'editorial' } },
    });
    const key = commerceTemplateKey(studio, 'product', 'before', 'blue-coat');
    expect(resolveCommerceSlot(key)).toMatchObject({ type: 'product', templateId: 'editorial', position: 'before' });
    expect(commerceTemplateKey(studio, 'product', 'after', 'green-coat')).toBe('product:after');
    const config = { contractVersion: 1, themeId: 'fashion-snapshop', themeVersion: '1.0.0', settings: { themeStudio: studio }, templates: {
      [key]: { sections: [{ id: 'hero', type: 'hero' }] },
    } };
    expect(ThemeConfigurationSchema.safeParse(config).success).toBe(true);
    expect(ThemeConfigurationSchema.safeParse({ ...config, settings: {} }).success).toBe(false);
    expect(ThemeConfigurationSchema.safeParse({ ...config, templates: { [key]: { sections: [{ id: 'footer', type: 'footer' }] } } }).success).toBe(false);
  });

  it('rejects assignments to a different resource type', () => {
    expect(ThemeStudioSchema.safeParse({
      templates: [{ id: 'editorial', type: 'product', name: 'Editorial' }],
      assignments: { collection: { coats: 'editorial' } },
    }).success).toBe(false);
  });

  it('binds typed metafields for the active resource and falls back when unset', () => {
    const studio = ThemeStudioSchema.parse({ metafields: [
      { key: 'custom.samples', name: 'Samples', resource: 'product', type: 'number', values: { 'blue-coat': 0 } },
      { key: 'custom.enabled', name: 'Enabled', resource: 'store', type: 'boolean', values: { store: false } },
    ] });
    expect(storefrontMetafieldSources(studio)).toContainEqual(expect.objectContaining({ group: 'metafield', types: ['number', 'range'] }));
    const settings = { count: 5, 'source:count': 'metafield.product.custom.samples', showOnMobile: true, 'source:showOnMobile': 'metafield.store.custom.enabled' };
    expect(resolveThemeSources(settings, storefrontMetafieldValues(studio, { product: 'blue-coat' }))).toMatchObject({ count: 0, showOnMobile: false });
    expect(resolveThemeSources(settings, storefrontMetafieldValues(studio, { product: 'green-coat' }))).toMatchObject({ count: 5, showOnMobile: false });
  });

  it('uses regional strings, then language strings, then the theme defaults', () => {
    const translations = { fr: { viewAll: 'Tout afficher' }, 'fr-CA': { quickAdd: 'Ajout rapide' } };
    expect(storefrontThemeStrings(translations, 'fr-CA')).toMatchObject({ viewAll: 'Tout afficher', quickAdd: 'Ajout rapide', soldOut: 'Sold out' });
    expect(storefrontThemeStrings(defaultThemeStudio.translations, 'en')).toMatchObject({ quickAdd: 'Quick add' });
  });
});
