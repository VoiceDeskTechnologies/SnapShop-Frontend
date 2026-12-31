export type Placement = 'bar' | 'popup' | 'both';
export type BarMotion = 'still' | 'scroll' | 'bounce' | 'glow';
export type Effect = 'none' | 'ribbons' | 'sparkles' | 'snow';

export const popupPresets = {
  bulletin: { label: 'Service bulletin', detail: 'A clear notice for service updates and maintenance.', background: '#EFF6FF', text: '#142746', accent: '#2250A0', effect: 'none' },
  launch: { label: 'Product launch', detail: 'Deep plum with a moving band of light.', background: '#27213B', text: '#FFF4FF', accent: '#EFBAFC', effect: 'sparkles' },
  celebration: { label: 'Milestone', detail: 'Warm peach and drifting ribbons.', background: '#FFF0DF', text: '#4A251D', accent: '#9C392D', effect: 'ribbons' },
  holiday: { label: 'Christmas', detail: 'Spiced red with a gentle snow flurry.', background: '#731F3C', text: '#FFFFFF', accent: '#FFE4AC', effect: 'snow' },
  jamaica: { label: 'Jamaican celebration', detail: 'Forest green, warm gold, and celebratory ribbons.', background: '#103A28', text: '#FFFCE8', accent: '#FFD55A', effect: 'ribbons' },
} satisfies Record<string, { label: string; detail: string; background: string; text: string; accent: string; effect: Effect }>;

export type AnnouncementPresentation = {
  placement: Placement; barMotion: BarMotion; speed: number; popupPreset: keyof typeof popupPresets;
  effect: Effect; background: string; text: string; accent: string;
  imageUrl: string; actionLabel: string; actionUrl: string;
};

export const defaultAnnouncementPresentation: AnnouncementPresentation = {
  placement: 'bar', barMotion: 'still', speed: 22, popupPreset: 'bulletin',
  effect: 'none', background: '#EFF6FF', text: '#142746', accent: '#2250A0',
  imageUrl: '', actionLabel: '', actionUrl: '',
};

export type PlatformAnnouncement = {
  id: string; title: string; message: string; kind: string; dismissible: boolean;
  starts_at: string; expires_at: string | null; presentation?: AnnouncementPresentation | null;
};

export const seasonPresets = {
  standard: { label: 'KwikPages standard', detail: 'The everyday workspace.', accent: '#92553E', surface: '#FBF7F3', labelColor: '#40281F', particles: 'none', ornament: 'none' },
  christmas: { label: 'Christmas in Jamaica', detail: 'Sorrel-red accents, a Santa hat, and snowfall.', accent: '#A72342', surface: '#FFF5F4', labelColor: '#611A2D', particles: 'snow', ornament: 'hat' },
  'new-year': { label: 'New Year', detail: 'Midnight plum, gold trim, and rising sparks.', accent: '#885B13', surface: '#FFF9E8', labelColor: '#53340B', particles: 'sparkles', ornament: 'star' },
  easter: { label: 'Easter weekend', detail: 'Lavender trim and floating petals.', accent: '#734392', surface: '#FAF3FF', labelColor: '#4C2B64', particles: 'ribbons', ornament: 'petal' },
  independence: { label: 'Jamaica Independence', detail: 'Black, green, and gold with a Jamaican flag accent.', accent: '#216540', surface: '#F1F8E9', labelColor: '#17482F', particles: 'ribbons', ornament: 'jamaica' },
  emancipation: { label: 'Emancipation Day', detail: 'Deep green and gold with a restrained glow.', accent: '#345A35', surface: '#F8F5E8', labelColor: '#2B4929', particles: 'sparkles', ornament: 'star' },
  carnival: { label: 'Carnival in Jamaica', detail: 'Bright magenta, turquoise, and animated ribbons.', accent: '#A4266D', surface: '#FFF0F8', labelColor: '#71194B', particles: 'ribbons', ornament: 'petal' },
} as const;

export type PlatformAppearance = { preset: keyof typeof seasonPresets; ornament: boolean; motion: boolean; accents: boolean };
export const defaultPlatformAppearance: PlatformAppearance = { preset: 'standard', ornament: true, motion: true, accents: true };
export const platformAppearanceKey = 'platform.appearance';

export function readPlatformAppearance(value: unknown): PlatformAppearance {
  if (!value || typeof value !== 'object') return defaultPlatformAppearance;
  const settings = value as Partial<PlatformAppearance>;
  return {
    preset: typeof settings.preset === 'string' && Object.hasOwn(seasonPresets, settings.preset) ? settings.preset : 'standard',
    ornament: settings.ornament !== false, motion: settings.motion !== false, accents: settings.accents !== false,
  };
}
