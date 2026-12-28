import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { StorefrontCanvas } from '@/components/storefront/storefront-canvas';
import { defaultStorefrontAppearance } from './hyperion';
import { resolveStorefrontColorScheme, storefrontColorPresets } from './storefront-color-schemes';

function luminance(hex: string) {
  const channels = [1, 3, 5].map(offset => Number.parseInt(hex.slice(offset, offset + 2), 16) / 255);
  return channels.reduce((sum, channel, index) => {
    const linear = channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
    return sum + linear * [0.2126, 0.7152, 0.0722][index]!;
  }, 0);
}

function contrast(a: string, b: string) {
  const values = [luminance(a), luminance(b)];
  return (Math.max(...values) + 0.05) / (Math.min(...values) + 0.05);
}

describe('storefront color schemes', () => {
  it.each(storefrontColorPresets)('keeps text, links and buttons readable in $name', scheme => {
    expect(contrast(scheme.background, scheme.text)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(scheme.background, scheme.accent)).toBeGreaterThanOrEqual(4.5);
    expect(contrast(scheme.accent, scheme.buttonText)).toBeGreaterThanOrEqual(4.5);
  });

  it('leaves custom schemes and unassigned sections available', () => {
    const custom = { id: 'a0baa9cc-bb79-4bcf-aca0-ece71fe0c831', name: 'Custom', background: '#FFFFFF', text: '#000000', accent: '#191919', buttonText: '#FFFFFF' };
    expect(resolveStorefrontColorScheme(custom.id, [custom])).toBe(custom);
    expect(resolveStorefrontColorScheme('', [custom])).toBeUndefined();
    expect(resolveStorefrontColorScheme('missing', [custom])).toBeUndefined();
  });

  it('renders a preset on the selected section without any saved custom palettes', () => {
    const scheme = storefrontColorPresets[0];
    const html = renderToStaticMarkup(<StorefrontCanvas
      storeName="Demo" base="/shop/demo" products={[]} pages={[]} policies={[]}
      appearance={{ ...defaultStorefrontAppearance, colorSchemes: [] }}
      sections={[
        { id: 'with-preset', type: 'rich-text', enabled: true, settings: { heading: 'New collection', colorScheme: scheme.id } },
        { id: 'original', type: 'rich-text', enabled: true, settings: { heading: 'About us', background: '#C0FFEE' } },
      ]}
    />);
    expect(html).toContain('background-color:' + scheme.background);
    expect(html).toContain('color:' + scheme.text);
    expect(html).toContain('--ssc-custom-accent:' + scheme.accent);
    expect(html).toContain('--ssc-custom-button-text:' + scheme.buttonText);
    expect(html).toContain('background-color:#C0FFEE');
  });
});
