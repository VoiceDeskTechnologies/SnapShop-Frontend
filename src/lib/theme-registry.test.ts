import { describe, expect, it } from 'vitest';
import { integratedThemes, themeRegistry } from './theme-registry';

describe('KwikPages theme registry adapters', () => {
  it('registers Pretty N’ Pink as the only shared-engine theme', () => {
    expect(themeRegistry).toHaveLength(1);
    expect(themeRegistry.map((theme) => theme.id)).toEqual(['fashion-snapshop']);
    for (const theme of themeRegistry) {
      expect(theme.version).toBe('1.0.0');
      expect(theme.sections).toContain('header');
      expect(theme.sections).toContain('hero');
      expect(theme.sections).toContain('featured-products');
      expect(theme.commerce).toBe('shared-snapshop-cart');
      expect(theme.editorSettings.length).toBeGreaterThan(0);
    }
  });

  it('keeps independent theme engines retired from the catalogue', () => {
    expect(integratedThemes).toEqual([]);
  });
});
