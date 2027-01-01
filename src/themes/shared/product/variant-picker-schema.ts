import type { SettingSchema } from '@/lib/theme-setting-schema';

function choice(id: string, label: string, values: Record<string, string>): SettingSchema {
  return { id, label, type: 'select', default: '', options: [
    { value: '', label: 'Theme default' },
    ...Object.entries(values).map(([value, label]) => ({ value, label })),
  ] };
}

export const variantPickerSettings = [
  choice('mode', 'Picker style', { square: 'Square buttons', select: 'Dropdown', pills: 'Pill buttons' }),
  choice('swatches', 'Color choices', { text: 'Text', color: 'Circular color swatches', image: 'Variant images' }),
  choice('unavailable', 'Sold-out options', { cross: 'Cross out', hide: 'Hide' }),
];
