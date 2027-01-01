import type { SettingSchema } from './theme-setting-schema';

export const themeNodeDragType = 'application/x-kwikpages-theme-node';

export type ThemeSetting = string | number | boolean;
export type ThemeNode = { type: string; settings: Record<string, ThemeSetting>; disabled?: boolean };
export type ThemeSection = ThemeNode & { blocks: Record<string, ThemeNode>; block_order: string[] };
export type ThemeTemplate = { sections: Record<string, ThemeSection>; order: string[] };
export type ThemeSelection = { sectionId: string; blockId?: string };

export type ThemeNodeSchema = {
  type: string;
  name: string;
  settings: SettingSchema[];
  limit?: number;
  required?: boolean;
  fixedOrder?: boolean;
  requires?: string;
};

export type ThemeSectionSchema = ThemeNodeSchema & { blocks?: ThemeNodeSchema[]; sectionLabel?: string };
export type ThemeTemplateSchema = { name: string; inspectorLabel?: string; addBlockLabel?: string; addSectionLabel?: string; sections: ThemeSectionSchema[] };

export function selectThemeNode(tree: ThemeTemplate, schema: ThemeTemplateSchema, selection?: ThemeSelection) {
  if (!selection) return;
  const section = tree.sections[selection.sectionId];
  if (!section) return;
  const sectionSchema = schema.sections.find(item => item.type === section.type);
  const block = selection.blockId && section.blocks[selection.blockId];
  const definition = selection.blockId ? block && sectionSchema?.blocks?.find(item => item.type === block.type) : sectionSchema;
  const node = selection.blockId ? block : section;
  if (node && definition) return { node, definition, section, sectionSchema };
}

export function findThemeSelection(tree: ThemeTemplate, id: string): ThemeSelection | undefined {
  if (Object.hasOwn(tree.sections, id)) return { sectionId: id };
  const sectionId = tree.order.find(key => Object.hasOwn(tree.sections[key]?.blocks ?? {}, id));
  return sectionId ? { sectionId, blockId: id } : undefined;
}

function replaceSection(tree: ThemeTemplate, id: string, section: ThemeSection) {
  return { ...tree, sections: { ...tree.sections, [id]: section } };
}

export function updateThemeNode(tree: ThemeTemplate, selection: ThemeSelection, change: (node: ThemeNode) => ThemeNode) {
  const { sectionId, blockId } = selection;
  const section = tree.sections[sectionId];
  if (!section) return tree;
  if (!blockId) return replaceSection(tree, sectionId, { ...section, ...change(section) });
  const block = section.blocks[blockId];
  return block ? replaceSection(tree, sectionId, { ...section, blocks: { ...section.blocks, [blockId]: change(block) } }) : tree;
}

export function removeThemeNode(tree: ThemeTemplate, { sectionId, blockId }: ThemeSelection) {
  if (!blockId) {
    const sections = { ...tree.sections };
    delete sections[sectionId];
    return { order: tree.order.filter(id => id !== sectionId), sections };
  }
  const section = tree.sections[sectionId];
  if (!section) return tree;
  const blocks = { ...section.blocks };
  delete blocks[blockId];
  return replaceSection(tree, sectionId, { ...section, blocks, block_order: section.block_order.filter(id => id !== blockId) });
}

export function moveThemeNode(tree: ThemeTemplate, from: ThemeSelection, to: ThemeSelection, after?: boolean) {
  if (Boolean(from.blockId) !== Boolean(to.blockId) || (from.blockId && from.sectionId !== to.sectionId)) return tree;
  const fromId = from.blockId ?? from.sectionId;
  const toId = to.blockId ?? to.sectionId;
  const section = from.blockId ? tree.sections[from.sectionId] : undefined;
  const order = section?.block_order ?? tree.order;
  if (fromId === toId || !order.includes(fromId) || !order.includes(toId)) return tree;
  const next = order.filter(id => id !== fromId);
  next.splice(next.indexOf(toId) + Number(after ?? order.indexOf(fromId) < order.indexOf(toId)), 0, fromId);
  return section ? replaceSection(tree, from.sectionId, { ...section, block_order: next }) : { ...tree, order: next };
}
