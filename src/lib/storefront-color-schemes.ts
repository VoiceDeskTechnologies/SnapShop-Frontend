import type { StorefrontColorScheme } from './hyperion';

export const storefrontColorPresets = [
  { id: 'preset:rosewater', name: 'Rosewater', background: '#FFF0F4', text: '#361F2C', accent: '#913755', buttonText: '#FFFFFF' },
  { id: 'preset:linen-espresso', name: 'Linen & Espresso', background: '#F8F1E7', text: '#30231C', accent: '#674234', buttonText: '#FFF9F2' },
  { id: 'preset:midnight-plum', name: 'Midnight Plum', background: '#251B2C', text: '#FAEDF7', accent: '#F2ABCD', buttonText: '#341B30' },
  { id: 'preset:olive-oat', name: 'Olive & Oat', background: '#F0F1E8', text: '#26382B', accent: '#376049', buttonText: '#FFFFFF' },
  { id: 'preset:porcelain-cobalt', name: 'Porcelain & Cobalt', background: '#F0F5FE', text: '#182641', accent: '#244B9B', buttonText: '#FFFFFF' },
  { id: 'preset:terracotta-cream', name: 'Terracotta & Cream', background: '#FFF2E9', text: '#422720', accent: '#9E422D', buttonText: '#FFFFFF' },
] as const satisfies readonly StorefrontColorScheme[];

export function resolveStorefrontColorScheme(schemeId: unknown, customSchemes: readonly StorefrontColorScheme[] = []) {
  return storefrontColorPresets.find(scheme => scheme.id === schemeId)
    ?? customSchemes.find(scheme => scheme.id === schemeId);
}
