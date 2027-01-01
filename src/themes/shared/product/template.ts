import { isProductBlockId, productBlockGroup, productTemplateBlocks, type ProductBlockStyles, type ProductMediaLayout, type ProductTemplateBlock } from '@/lib/product-template';
import type { PagePresentation } from '@/lib/storefront-page-layout';
import type { ThemeSection, ThemeSetting, ThemeTemplate } from '@/lib/theme-template';

const layoutId = 'layout';
const layoutType = 'product-information';

function compact(values: Record<string, ThemeSetting | undefined>): Record<string, ThemeSetting> {
  return Object.fromEntries(Object.entries(values).filter(([, value]) => value !== undefined && value !== '')) as Record<string, ThemeSetting>;
}

export function productTemplateFor(presentation: PagePresentation = {}): ThemeTemplate {
  if (presentation.productTemplate) return presentation.productTemplate;

  const { scheme, width, spacing, alignment, intro, gallery, productBlocks, productStyles, productMedia } = presentation;
  const { width: mediaWidth, position: mediaPosition, gallery: mediaGallery, ...media } = productMedia ?? {};
  const main: ThemeSection = {
    type: layoutType, settings: compact({ scheme, width, spacing, alignment, intro, gallery, mediaWidth, mediaPosition, mediaGallery, ...media }),
    blocks: { gallery: { type: 'gallery', settings: compact({ ...productStyles?.gallery }) } }, block_order: [],
  };
  const sections: ThemeTemplate['sections'] = { [layoutId]: main };
  const order = [layoutId];
  const blocks = productTemplateBlocks(productBlocks).filter(block => !block.removed);
  if (blocks.some(block => block.id === 'browse')) main.block_order.push('browse');
  main.block_order.push('gallery');
  for (const block of blocks) {
    const node = { type: block.id, settings: compact({ ...productStyles?.[block.id] }), ...(block.enabled ? {} : { disabled: true }) };
    if (productBlockGroup(block.id) === 'section') {
      sections[block.id] = { ...node, blocks: {}, block_order: [] };
      order.push(block.id);
    } else {
      main.blocks[block.id] = node;
      if (block.id !== 'browse') main.block_order.push(block.id);
    }
  }
  return { sections, order };
}

export function saveProductTemplate(tree: ThemeTemplate, presentation: PagePresentation = {}): PagePresentation {
  const legacy = new Set(['scheme', 'width', 'spacing', 'alignment', 'intro', 'gallery', 'productBlocks', 'productStyles', 'productMedia']);
  return { ...Object.fromEntries(Object.entries(presentation).filter(([id]) => !legacy.has(id))), productTemplate: tree };
}

// The native storefront UI still uses named props for its media, color, and inventory components.
export function productPresentationForRender(presentation?: PagePresentation): PagePresentation | undefined {
  const tree = presentation?.productTemplate;
  if (!tree) return presentation;
  const main = tree.order.map(id => tree.sections[id]).find(section => section?.type === layoutType);
  const { mediaWidth, mediaPosition, mediaGallery, mobile, zoom, sticky, paddingTop, paddingBottom, ...layout } = main?.settings ?? {};
  const blockStyles: ProductBlockStyles = {};
  const active: ProductTemplateBlock[] = [];
  for (const node of [
    ...(main?.block_order.map(id => main.blocks[id]) ?? []),
    ...tree.order.map(id => tree.sections[id]).filter(section => section?.type !== layoutType),
  ]) {
    if (node?.type === 'gallery') blockStyles.gallery = node.settings;
    if (!isProductBlockId(node?.type)) continue;
    const id = node.type;
    active.push({ id, enabled: !node.disabled });
    blockStyles[id] = node.settings;
  }
  // Missing nodes deliberately stay removed. Historical drafts still use the legacy defaults above.
  const productBlocks = [...active, ...productTemplateBlocks().filter(block => !active.some(item => item.id === block.id))
    .map(block => ({ ...block, removed: true }))];
  return {
    ...presentation, ...layout as PagePresentation, productBlocks, productStyles: blockStyles,
    productMedia: { width: mediaWidth, position: mediaPosition, gallery: mediaGallery, mobile, zoom, sticky, paddingTop, paddingBottom } as ProductMediaLayout,
  };
}
