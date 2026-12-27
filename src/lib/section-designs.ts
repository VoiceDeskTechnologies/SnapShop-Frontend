import { starterMenuLinks } from './store-navigation';
import { storefrontSectionCatalog, storefrontSectionTemplates, type StorefrontSection, type StorefrontSectionType } from './storefront-sections';

type Settings = StorefrontSection['settings'];
type Variant = { id: string; name: string; styles: Settings };
const variants: Partial<Record<StorefrontSectionType, Variant[]>> = {
  hero: [
    { id: 'cover', name: 'Centered cover', styles: { height: 580, align: 'center', background: '#19191b', color: '#ffffff' } },
    { id: 'compact', name: 'Compact campaign', styles: { height: 320, align: 'left', background: '#fff0e9', color: '#282422' } },
  ],
  announcement: [
    { id: 'ticker', name: 'Scrolling announcement', styles: { motion: 'scroll', background: '#242426', color: '#ffffff' } },
  ],
  'featured-products': [
    { id: 'editorial', name: 'Editorial product cards', styles: { cardLayout: 'editorial', columns: 3, alignment: 'left' } },
    { id: 'compact', name: 'Compact product grid', styles: { cardLayout: 'compact', columns: 5, alignment: 'center', swipeOnMobile: false } },
    { id: 'models', name: '3D product showcase', styles: { cardLayout: '3d', columns: 2, alignment: 'left' } },
  ],
  'collection-grid': [
    { id: 'editorial', name: 'Editorial collection', styles: { cardLayout: 'editorial', columns: 2, alignment: 'center' } },
  ],
  'rich-text': [
    { id: 'ink', name: 'Dark editorial text', styles: { align: 'left', background: '#202124', color: '#ffffff' } },
  ],
  'promotional-banner': [
    { id: 'contrast', name: 'High contrast promotion', styles: { background: '#1b1b1c', color: '#ffffff' } },
  ],
  footer: [
    { id: 'minimal', name: 'Compact footer', styles: { showNewsletter: false, paymentAlignment: 'right' } },
  ],
};

export const sectionDesigns = storefrontSectionCatalog.flatMap(item => {
  const options = variants[item.type] ?? [];
  const keys = new Set(options.flatMap(option => Object.keys(option.styles)));
  const defaults: Settings = Object.fromEntries([...keys].map(key =>
    [key, item.settings[key] ?? (key === 'swipeOnMobile' ? true : '')]));
  return [{ id: 'default', name: item.name, styles: {} }, ...options].map(option => ({
    ...item, id: item.type + ':' + option.id, name: option.name,
    templates: storefrontSectionTemplates[item.type],
    styles: { ...defaults, ...option.styles },
    settings: { ...item.settings, ...defaults, ...option.styles },
  }));
});
export type SectionDesign = typeof sectionDesigns[number] & { saved?: StorefrontSection };

export function savedDesigns(items: StorefrontSection[], available: SectionDesign[]): SectionDesign[] {
  return items.flatMap(item => {
    const base = available.find(design => design.type === item.type);
    return base ? [{ ...base, id: 'saved:' + item.id, category: 'Saved', name: item.name || base.name,
      settings: item.settings, saved: item }] : [];
  });
}

export function copySection(section: StorefrontSection, id: string): StorefrontSection {
  return { ...section, id, settings: { ...section.settings },
    blocks: section.blocks?.map(block => ({ ...block, id: crypto.randomUUID(), settings: { ...block.settings } })) };
}

export function replaceDesign(section: StorefrontSection, design: SectionDesign): StorefrontSection {
  if (section.type !== design.type) return section;
  return { ...section, settings: { ...section.settings, ...design.styles } };
}

export function insertDesign(sections: StorefrontSection[], design: SectionDesign, index: number, id: string) {
  if (sections.length >= 30 || !Number.isInteger(index) || index < 0 || index > sections.length) return sections;
  const next = sections.slice();
  const section: StorefrontSection = design.saved ? copySection(design.saved, id)
    : { id, type: design.type, enabled: true, settings: { ...design.settings } };
  if (!design.saved && design.type === 'menu') {
    section.blocks = starterMenuLinks.map(link => ({
      id: crypto.randomUUID(), type: 'link', enabled: true, settings: { ...link },
    }));
  }
  next.splice(index, 0, section);
  return next;
}

export function moveItem<T>(items: T[], from: number, to: number) {
  if (from === to || ![from, to].every(index => Number.isInteger(index) && index >= 0 && index < items.length)) return items;
  const next = items.slice();
  next.splice(to, 0, next.splice(from, 1)[0]!);
  return next;
}

export function applyLayoutStyles(sections: StorefrontSection[], preset: StorefrontSection[]) {
  const styleKeys = ['background', 'color', 'align', 'alignment', 'height', 'cardLayout', 'columns'];
  return sections.map(section => {
    const match = preset.find(item => item.id === section.id && item.type === section.type)
      ?? preset.find(item => item.type === section.type);
    if (!match) return section;
    const styles = Object.fromEntries(Object.entries(match.settings).filter(([key]) => styleKeys.includes(key)));
    return { ...section, settings: { ...section.settings, ...styles } };
  });
}
