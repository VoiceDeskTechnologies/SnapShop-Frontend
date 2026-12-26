import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { commerceSlots } from '@snapshop/theme-contract';
import { CommerceSlot } from '@/components/storefront/commerce-slot';
import { StorefrontCanvas } from '@/components/storefront/storefront-canvas';
import { elementRules, elementStyle } from './storefront-elements';
import { applyLayoutStyles, insertDesign, moveItem, replaceDesign, savedDesigns, sectionDesigns } from './section-designs';
import type { StorefrontSection } from './storefront-sections';

const hero: StorefrontSection = {
  id: 'intro', type: 'hero', enabled: true, settings: {
    heading: 'Made locally', text: 'Hand printed in Kingston', imageUrl: '/banner.png',
    imageAlt: 'Printing press', buttonText: 'Browse', buttonUrl: '/collections/new',
    element_heading_mobile_size: 24, element_heading_tablet_align: 'right',
  },
};

describe('storefront element editing', () => {
  it('keeps merchant content and identity when switching designs', () => {
    const compact = sectionDesigns.find(item => item.id === 'hero:compact')!;
    const next = replaceDesign(hero, compact);
    expect(next).toMatchObject({ ...hero, settings: { ...hero.settings, height: 320, align: 'left' } });
    expect(replaceDesign(hero, sectionDesigns.find(item => item.type === 'footer')!)).toBe(hero);
    expect(hero.settings.height).toBeUndefined();
    expect(new Set(sectionDesigns.map(item => item.id)).size).toBe(sectionDesigns.length);
  });

  it('inserts at the requested boundary, reorders by identity and rejects invalid positions', () => {
    const design = sectionDesigns.find(item => item.id === 'rich-text:ink')!;
    const sections = insertDesign([hero], design, 0, 'story');
    expect(sections.map(item => item.id)).toEqual(['story', 'intro']);
    expect(moveItem(sections, 1, 0)[0]).toBe(hero);
    expect(moveItem(sections, -1, 0)).toBe(sections);
    expect(insertDesign(sections, design, 3, 'bad')).toBe(sections);
    expect(insertDesign(Array(30).fill(hero), design, 0, 'extra')).toHaveLength(30);
  });

  it('preserves section order, content, device overrides and custom sections across layout changes', () => {
    const story: StorefrontSection = { id: 'story', type: 'rich-text', enabled: false, settings: { heading: 'My story' } };
    const result = applyLayoutStyles([story, hero], [{ ...hero, id: 'preset', settings: { heading: 'Sample', height: 580 } }]);
    expect(result).toEqual([story, { ...hero, settings: { ...hero.settings, height: 580 } }]);
  });

  it('copies reusable blocks with independent IDs and filters incompatible designs', () => {
    const saved: StorefrontSection = { id: 'faq', type: 'faq', name: 'Custom questions', enabled: true, settings: {},
      blocks: [{ id: 'question', type: 'question', enabled: true, settings: { answer: 'Yes' } }] };
    expect(savedDesigns([saved], sectionDesigns.filter(item => item.type === 'hero'))).toEqual([]);
    const [copy] = insertDesign([], savedDesigns([saved], sectionDesigns)[0]!, 0, 'copy');
    expect(copy?.id).toBe('copy');
    expect(copy?.blocks?.[0]?.id).not.toBe('question');
    expect(copy?.blocks?.[0]?.settings).toEqual({ answer: 'Yes' });
    expect(copy?.blocks?.[0]?.settings).not.toBe(saved.blocks?.[0]?.settings);
  });

  it('limits styles by element and device without interpolating merchant CSS', () => {
    const settings = { ...hero.settings, element_heading_mobile_size: 900, element_heading_mobile_color: 'red;background:url(x)',
      element_heading_mobile_font: 'inherit}', element_heading_mobile_fit: 'contain', element_heading_mobile_align: 'right' };
    expect(elementStyle(settings, 'heading', 'mobile')).toEqual({ 'font-size': '96px', 'text-align': 'right' });
    expect(elementStyle(settings, 'heading', 'desktop')).toEqual({});
    expect(elementStyle(settings, 'imageUrl', 'mobile')).toEqual({});
    expect(elementRules('test', [{ ...hero, id: '}</style>', settings }])).not.toMatch(/url\(|<\/style>|inherit/);
  });

  it('renders the same styled content in the editor and shop with selection only in the editor', () => {
    for (const interactive of [true, false]) {
      const html = renderToStaticMarkup(<StorefrontCanvas sections={[hero]} products={[]} pages={[]} policies={[]}
        base="/shop/test" storeName="Test" selectedId="intro" selectedElement="heading" interactive={interactive}/>);
      expect(html).toContain('font-size:24px');
      expect(html).toContain('data-element="buttonText"');
      expect(html).toContain('alt="Printing press"');
      expect(html.includes('data-editing="true"')).toBe(interactive);
    }
  });

  it.each(commerceSlots)('renders only compatible sections in $key', slot => {
    const section: StorefrontSection = { id: 'story', type: 'rich-text', enabled: true, settings: { heading: 'Shop story' } };
    const store = { name: 'Test', currency: 'USD', products: [],
      theme: { commerceSections: { [slot.key]: [section, { ...section, type: 'header' as const }] } } };
    const html = renderToStaticMarkup(<CommerceSlot store={store} slug="test" page={slot.type} position={slot.position}/>);
    expect(html).toContain('Shop story');
    expect(html).not.toContain('<header');
    expect(html).not.toContain('<main');
  });
});
