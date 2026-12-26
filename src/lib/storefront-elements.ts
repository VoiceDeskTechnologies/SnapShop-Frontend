import type { StorefrontSection, StorefrontSectionType } from './storefront-sections';

export const elementLabels = {
  eyebrow: 'Eyebrow', heading: 'Heading', text: 'Description', buttonText: 'Button', imageUrl: 'Image',
};
export type ElementKey = keyof typeof elementLabels;
export type Device = 'desktop' | 'tablet' | 'mobile';
type Settings = StorefrontSection['settings'];

const elements: Partial<Record<StorefrontSectionType, ElementKey[]>> = {
  hero: ['eyebrow', 'heading', 'text', 'buttonText', 'imageUrl'],
  'rich-text': ['eyebrow', 'heading', 'text'],
  'image-text': ['heading', 'text', 'buttonText', 'imageUrl'],
  'promotional-banner': ['eyebrow', 'heading', 'text', 'buttonText'],
  'featured-products': ['heading'], 'collection-grid': ['heading'], 'collection-list': ['heading'],
  'image-gallery': ['heading'], video: ['heading', 'text'],
};

export function editableElements(type: StorefrontSectionType) {
  return elements[type] ?? [];
}

export const elementFonts = {
  sans: 'Arial, Helvetica, sans-serif',
  serif: 'Georgia, serif',
  mono: 'ui-monospace, monospace',
};
export const elementLimits = {
  size: [10, 96], weight: [300, 900], spacing: [0, 12], line: [100, 220],
  radius: [0, 60], padding: [0, 32], width: [30, 100],
} as const;

export function elementPrefix(key: ElementKey, device: Device) {
  return `element_${key}_${device}_`;
}

// Only emit known declarations. Values may also come from old drafts or the API.
const properties: Record<string, string> = {
  size: 'font-size', line: 'line-height', font: 'font-family', weight: 'font-weight',
  spacing: 'letter-spacing', align: 'text-align', width: 'width', color: 'color',
  background: 'background-color', radius: 'border-radius', padding: 'padding',
  fit: 'object-fit', position: 'object-position',
};
export function elementStyle(settings: Settings, key: ElementKey, device: Device) {
  const style: Record<string, string> = {};
  const prefix = elementPrefix(key, device);
  const set = (name: string, value: string) => { style[properties[name]!] = value; };
  const choice = (name: string, allowed: readonly string[]) => {
    const value = settings[prefix + name];
    if (typeof value === 'string' && allowed.includes(value)) set(name, value);
  };
  const color = (name: string) => {
    const value = settings[prefix + name];
    if (typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value)) set(name, value);
  };
  const length = (name: keyof typeof elementLimits, unit = 'px') => {
    const value = settings[prefix + name];
    const [min, max] = elementLimits[name];
    if (typeof value === 'number' && Number.isFinite(value)) {
      set(name, Math.max(min, Math.min(max, value)) + unit);
    }
  };
  if (key === 'imageUrl') {
    choice('fit', ['cover', 'contain']);
    choice('position', ['center', 'left', 'right', 'top', 'bottom']);
    length('radius');
  } else {
    const font = settings[prefix + 'font'];
    if (typeof font === 'string' && Object.hasOwn(elementFonts, font)) set('font', elementFonts[font as keyof typeof elementFonts]);
    length('size');
    length('line', '%');
    length('spacing');
    length('weight', '');
    color('color');
    if (key === 'buttonText') {
      color('background');
      length('radius');
      length('padding');
    } else {
      length('width', '%');
      choice('align', ['left', 'center', 'right']);
    }
  }
  return style;
}

export function elementRules(scope: string, sections: StorefrontSection[]) {
  const breakpoints = { desktop: '(width > 1024px)', tablet: '(760px < width <= 1024px)', mobile: '(width <= 760px)' };
  return (Object.keys(breakpoints) as Device[]).map(device => {
    const rules = sections.flatMap((section, index) => {
      if (!Object.keys(section.settings).some(key => key.startsWith('element_'))) return [];
      return editableElements(section.type).map(key => {
        const css = Object.entries(elementStyle(section.settings, key, device))
          .map(([property, value]) => `${property}:${value}!important`).join(';');
        return css ? `[data-canvas="${scope.replace(/[^a-zA-Z0-9_-]/g, '')}"] > [data-slot="${index}"] [data-element="${key}"]{${css}}` : '';
      });
    }).join('');
    return rules ? `@container ssc-storefront ${breakpoints[device]}{${rules}}` : '';
  }).join('');
}
