import { createHash } from 'node:crypto';
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { getDemoHeroImage, getDemoStyle, getDemoTheme, getShowcaseProducts, hasEnhancedDemo, listDemoThemes } from './demo-themes';

const expected = [
  'mode', 'glow', 'techline', 'haven', 'freshmart', 'luxe', 'active', 'pixel', 'bloom', 'urban', 'craft',
  'vogue', 'monochrome', 'skinlab', 'sneakerhead', 'electron', 'casa', 'velocity', 'aurelia', 'nexus',
  'noir', 'impact', 'atelier', 'dynasty', 'hyperion', 'obsession', 'infinity',
  'kaira', 'furni', 'gymlife', 'tailstore', 'electro', 'sarab', 'frozenyogurtshop', 'logistica', 'stylish', 'fashion-snapshop',
];

describe('theme demo collection', () => {
  it('provides every requested demo with a distinct composition and usable sample products', () => {
    const themes = listDemoThemes();
    expect(themes.map((theme) => theme.slug).sort()).toEqual([...expected].sort());
    const compositions = new Set(themes.map((theme) => [theme.header, theme.hero, theme.section, theme.cards].join(':')));
    expect(compositions.size).toBe(expected.length);
    for (const theme of themes) {
      expect(getDemoTheme(theme.slug)?.name).toBe(theme.name);
      const products = getShowcaseProducts(theme.industry);
      expect(products.length).toBeGreaterThanOrEqual(4);
      expect(new Set(products.map((product) => product.id)).size).toBe(products.length);
      expect(new Set(products.map((product) => product.collection)).size).toBeGreaterThanOrEqual(2);
      expect(products.every((product) => product.options.length > 0 && product.priceCents > 0)).toBe(true);
    }
    expect(getDemoTheme('not-a-theme')).toBeUndefined();
  });

  it('gives each premium demo an alternate layout and leaves free demos without premium controls', () => {
    const themes = listDemoThemes();
    const premium = themes.filter((theme) => hasEnhancedDemo(theme.slug));
    expect(premium.map((theme) => theme.slug)).toEqual([
      'vogue', 'monochrome', 'skinlab', 'sneakerhead', 'electron', 'casa', 'velocity', 'aurelia',
      'nexus', 'noir', 'impact', 'atelier', 'dynasty', 'hyperion', 'obsession', 'infinity',
    ]);
    for (const theme of premium) {
      const alternate = getDemoStyle(theme, 'alternate');
      expect(alternate.hero).not.toBe(theme.hero);
      expect(alternate.header).not.toBe(theme.header);
      expect(alternate.cards).not.toBe(theme.cards);
    }
    expect(hasEnhancedDemo('mode')).toBe(false);
  });

  it('uses existing hero art for every demo and keeps each supplied preview image distinct', () => {
    const screenshots = new Set<string>();
    const assets = readdirSync(new URL('../../public/theme-assets/', import.meta.url));
    for (const theme of listDemoThemes()) {
      const heroPath = getDemoHeroImage(theme, getShowcaseProducts(theme.industry)[0]!.image);
      const hero = readFileSync(new URL(`../../public${heroPath}`, import.meta.url));
      expect(hero.length).toBeGreaterThan(1000);
    }
    const previews = assets.filter((asset) => asset.endsWith('-preview.png'));
    for (const preview of previews) {
      const screenshot = readFileSync(new URL(`../../public/theme-assets/${preview}`, import.meta.url));
      expect(screenshot.subarray(0, 8).toString('hex')).toBe('89504e470d0a1a0a');
      expect(screenshot.length).toBeGreaterThan(10000);
      screenshots.add(createHash('sha256').update(screenshot).digest('hex'));
    }
    expect(screenshots.size).toBe(previews.length);
    expect(previews.length).toBeGreaterThanOrEqual(30);
  });
});
