import { describe, expect, it } from 'vitest';
import { migrateLegacyStorefrontSnapshot, validateThemeConfiguration } from '@snapshop/theme-contract';
import { getLegacyThemeContract, migrateLegacySections, storefrontSectionCatalog } from './storefront-sections';
import { themeRegistry } from './theme-registry';

describe('KwikPages universal theme contract', () => {
  it('validates every current theme through the compatibility adapter', () => {
    for (const theme of themeRegistry) {
      expect(theme.contract.theme.id).toBe(theme.id);
      expect(theme.contract.schemaVersion).toBe(1);
      expect(theme.contract.sections.hero).toBeDefined();
    }
    expect(themeRegistry.find((theme) => theme.id === 'fashion-snapshop')?.contract.sections.faq?.blocks).toEqual(expect.arrayContaining([expect.objectContaining({ type: 'question' })]));
    expect(themeRegistry.find((theme) => theme.id === 'fashion-snapshop')?.contract.sections.benefits?.blocks).toEqual(expect.arrayContaining([expect.objectContaining({ type: 'benefit' })]));
  });

  it('wraps legacy JSON without dropping unknown source data', () => {
    const source = { headline: 'Original heading', extraMerchantField: { keep: true }, sections: [{ id: 'hero-1', type: 'hero', enabled: true, settings: { heading: 'Original hero' } }] };
    const result = migrateLegacyStorefrontSnapshot(source, 'origin');
    expect(result.success).toBe(true);
    if (!result.success) return;
    expect(result.data.templates.home?.sections[0]?.settings.heading).toBe('Original hero');
    expect(result.data.metadata.legacySnapshot).toEqual(source);
    expect(result.warnings).toContain('Legacy storefront JSON was wrapped without deleting or rewriting its source fields.');
  });

  it('reports unsupported sections while returning supported sections with stable IDs', () => {
    const result = migrateLegacySections([
      { id: 'hero-keep', type: 'hero', enabled: true, settings: { heading: 'Keep' } },
      { id: 'custom-preserve', type: 'unknown-theme-widget', settings: {} },
    ], ['hero']);
    expect(result.sections).toEqual([{ id: 'hero-keep', type: 'hero', enabled: true, settings: { heading: 'Keep' }, blocks: [] }]);
    expect(result.warnings).toHaveLength(1);
  });

  it('rejects values that do not match the declared setting schema', () => {
    const contract = getLegacyThemeContract('origin', 'Origin', '1.0.0', ['hero']);
    const configuration = {
      contractVersion: 1, themeId: 'origin', themeVersion: '1.0.0', settings: {},
      templates: { home: { name: 'Home', sections: [{ id: 'hero-1', type: 'hero', enabled: true, settings: { height: 'very tall' }, blocks: [] }] } },
      sectionGroups: {}, appEmbeds: [], sourceVersion: 0, metadata: {},
    };
    const result = validateThemeConfiguration(contract, configuration);
    expect(result.success).toBe(false);
    expect(result.issues.some((issue) => issue.message.includes('does not match number'))).toBe(true);
    expect(storefrontSectionCatalog.length).toBeGreaterThan(10);
  });
});
