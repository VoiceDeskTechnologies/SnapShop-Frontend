import type { StorefrontBlock, StorefrontSection } from './storefront-sections';

const options = (values: [string, string][]) => values.map(([value, label]) => ({ value, label }));

export const moodTileDefinition = {
  type: 'mood-tile',
  name: 'Tile',
  limit: { max: 24 },
  settings: [
    { id: 'label', label: 'Title', type: 'text', default: 'New tile', validation: { maxLength: 100 } },
    { id: 'description', label: 'Description', type: 'textarea', validation: { maxLength: 240 } },
    { id: 'imageUrl', label: 'Tile image', type: 'image_picker' },
    { id: 'imageAlt', label: 'Image alt text', type: 'text', validation: { maxLength: 160 } },
    { id: 'imageFocal', label: 'Image focal point', type: 'text' },
    { id: 'cardStyle', label: 'Card style', type: 'select', default: 'overlay', options: options([
      ['overlay', 'Image with text overlay'], ['caption', 'Caption below image'], ['framed', 'Framed card'],
    ]) },
    { id: 'cardColor', label: 'Card background color', type: 'color' },
    { id: 'textColor', label: 'Title and description color', type: 'color' },
    { id: 'cornerRadius', label: 'Corner radius', type: 'number', min: 0, max: 48, unit: 'px' },
    { id: 'buttonLabel', label: 'Button text', type: 'text', default: 'Shop now', validation: { maxLength: 32 } },
    { id: 'href', label: 'Button link', type: 'url' },
    { id: 'buttonStyle', label: 'Button style', type: 'select', default: 'text', options: options([
      ['text', 'Text link'], ['solid', 'Solid'], ['outline', 'Outline'], ['pill', 'Pill'], ['hidden', 'Hide button'],
    ]) },
    { id: 'buttonColor', label: 'Button background or border color', type: 'color' },
    { id: 'buttonTextColor', label: 'Button text color', type: 'color' },
  ],
};

export function getMoodTiles(section: StorefrontSection): StorefrontBlock[] {
  const blocks = section.blocks?.filter(block => block.type === moodTileDefinition.type) ?? [];
  if (blocks.length || section.settings.moodTilesVersion === 1) return blocks;

  return String(section.settings.items ?? '').split('\n').flatMap((line, index) => {
    const [title, imageUrl, handle] = line.split('|').map(value => value.trim());
    if (!title || !imageUrl) return [];
    const slug = handle || title.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    return [{
      id: 'mood-tile-' + (index + 1), type: moodTileDefinition.type, enabled: true,
      settings: { label: title, imageUrl, href: '/collections/' + encodeURIComponent(slug), buttonLabel: 'Shop now' },
    }];
  });
}

export function makeMoodTilesEditable(section: StorefrontSection): StorefrontSection {
  if (section.type !== 'fashion-categories' || section.settings.moodTilesVersion === 1) return section;
  return {
    ...section,
    settings: { ...section.settings, moodTilesVersion: 1 },
    blocks: [...(section.blocks?.filter(block => block.type !== moodTileDefinition.type) ?? []), ...getMoodTiles(section)],
  };
}
