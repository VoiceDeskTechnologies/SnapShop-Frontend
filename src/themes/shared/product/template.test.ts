import { describe, expect, it } from 'vitest';
import { findThemeSelection, moveThemeNode, selectThemeNode, updateThemeNode } from '@/lib/theme-template';
import { productPresentationForRender, productTemplateFor, saveProductTemplate } from './template';
import { productTemplateSchema } from './schema';

describe('theme-owned product templates', () => {
  it('migrates legacy order, hidden blocks, storefront layout, and dynamic settings', () => {
    const legacy = {
      width: 'wide' as const,
      gallery: 'stacked' as const,
      productMedia: { width: '65' as const, gallery: 'grid' as const, sticky: false },
      productBlocks: [{ id: 'price' as const, enabled: false }, { id: 'accordion' as const, enabled: true }, { id: 'title' as const, enabled: true }],
      productStyles: { accordion: { source: 'metafield.product.custom.care', body: 'Fallback care' } },
    };
    const template = productTemplateFor(legacy);
    expect(template.sections.layout?.block_order.slice(0, 5)).toEqual(['browse', 'gallery', 'price', 'accordion', 'title']);
    const saved = saveProductTemplate(template, legacy);
    expect(saved).toEqual({ productTemplate: template });
    const rendered = productPresentationForRender(saved);
    expect(rendered?.productMedia).toMatchObject(legacy.productMedia);
    expect(rendered).toMatchObject({ width: 'wide', gallery: 'stacked', productStyles: legacy.productStyles });
    expect(rendered?.productBlocks?.find(block => block.id === 'price')?.enabled).toBe(false);
    expect(rendered?.productBlocks?.find(block => block.id === 'recent')?.removed).toBe(true);
  });

  it('looks up a block schema by its instance ID and edits only that node', () => {
    const tree = productTemplateFor();
    const main = tree.sections.layout!;
    const picker = main.blocks.options!;
    delete main.blocks.options;
    main.blocks['variant-1'] = picker;
    main.block_order = main.block_order.map(id => id === 'options' ? 'variant-1' : id);

    const selection = findThemeSelection(tree, 'variant-1')!;
    expect(selection).toEqual({ sectionId: 'layout', blockId: 'variant-1' });
    expect(selectThemeNode(tree, productTemplateSchema, selection)?.definition.settings.find(field => field.id === 'mode')?.options)
      .toContainEqual({ value: 'pills', label: 'Pill buttons' });
    const changed = updateThemeNode(tree, selection, node => ({ ...node, settings: { mode: 'pills' } }));
    expect(picker.settings).toEqual({});
    expect(productPresentationForRender({ productTemplate: changed })?.productStyles?.options?.mode).toBe('pills');
    expect(moveThemeNode(changed, selection, { sectionId: 'reviews' })).toBe(changed);
  });
});
