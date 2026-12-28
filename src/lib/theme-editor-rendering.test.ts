<<<<<<< HEAD
import { describe, expect, it } from 'vitest';
import { diffThemeSections, applyThemeSectionPatch } from './theme-preview';
=======
﻿import { describe, expect, it } from 'vitest';
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
import { scopedThemeCss } from './scoped-theme-css';
import { richTextHtml, storeRichText } from './theme-rich-text';
import { resolveThemeSources } from './theme-sources';
import { storefrontVideoEmbed } from './storefront-video';
import { withSharedSections, type StorefrontSection } from './storefront-sections';

const section = (id: string, type: StorefrontSection['type'], enabled = true): StorefrontSection => ({ id, type, enabled, settings: {} });

describe('visual theme editor rendering', () => {
  it('keeps shared group order and visibility when changing templates', () => {
    const template = [section('old-header', 'header'), section('content', 'rich-text'), section('old-footer', 'footer')];
    const groups = [section('announcement', 'announcement'), section('header', 'header', false), section('footer', 'footer')];
    expect(withSharedSections(template, groups)).toEqual([groups[0], groups[1], template[1], groups[2]]);
    expect(withSharedSections(template, [])).toEqual([template[1]]);
    const local = { ...section('local-announcement', 'announcement'), settings: { sectionZone: 'template' } };
    expect(withSharedSections([local, ...template], groups)).toEqual([groups[0], groups[1], local, template[1], groups[2]]);
  });

<<<<<<< HEAD
  it('applies sparse preview updates and uses a full replacement for reorder', () => {
    const original = [section('one', 'header'), section('two', 'hero')];
    const changed = [original[0]!, { ...original[1]!, settings: { heading: 'New heading' } }];
    const patch = diffThemeSections(original, changed);
    expect(patch).toEqual([[1, changed[1]]]);
    expect(applyThemeSectionPatch(original, patch)).toEqual(changed);
    expect(applyThemeSectionPatch(original, patch)[0]).toBe(original[0]);
    expect(diffThemeSections(original, [original[1]!, original[0]!])).toBeUndefined();
  });

=======
>>>>>>> c8ecff733e84ed48e590cb27ae84c1b47ea1d987
  it('resolves storefront sources and retains editable fallbacks', () => {
    const settings = { heading: 'Fallback', 'source:heading': 'product.title', count: 4, 'source:count': 'product.price' };
    expect(resolveThemeSources(settings, { 'product.title': '', 'product.price': 0 })).toMatchObject({ heading: 'Fallback', count: 0 });
    expect(resolveThemeSources(settings, { 'product.title': 'A new title' })).toMatchObject({ heading: 'A new title', count: 4 });
    expect(settings.heading).toBe('Fallback');
  });

  it('scopes nested rules and omits unsupported or invalid CSS', () => {
    expect(scopedThemeCss('h2 { color: red; } @media (max-width: 500px) { p { color: blue; } }', '[data-canvas="x"]'))
      .toContain('@scope ([data-canvas="x"])');
    expect(scopedThemeCss('@import "extra.css";', '.scope')).toBe('');
    expect(scopedThemeCss('h2 { color: red', '.scope')).toBe('');
  });

  it('keeps rich text formatting and strips attributes outside the supported set', () => {
    expect(richTextHtml(storeRichText('<p style="color:red">Text <strong>bold</strong><a href="/pages/contact">link</a></p>')))
      .toBe('<p>Text <strong>bold</strong><a href="/pages/contact">link</a></p>');
    expect(richTextHtml('Legacy <heading>\nNew line')).toBe('Legacy &lt;heading&gt;<br>New line');
  });

  it('normalizes only supported video providers', () => {
    expect(storefrontVideoEmbed('https://youtu.be/abcdefgh123')).toBe('https://www.youtube-nocookie.com/embed/abcdefgh123');
    expect(storefrontVideoEmbed('https://vimeo.com/12345')).toBe('https://player.vimeo.com/video/12345');
    expect(storefrontVideoEmbed('https://example.org/video/12345')).toBeNull();
  });
});
