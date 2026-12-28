import type { CSSProperties } from 'react';
import { seasonPresets, type PlatformAppearance } from '@/lib/platform-presentation';

export function platformSeasonAttributes(appearance: PlatformAppearance) {
  const season = seasonPresets[appearance.preset];
  return {
    'data-platform-season': appearance.preset === 'standard' ? undefined : appearance.preset,
    'data-season-ornament': appearance.ornament && season.ornament !== 'none' ? season.ornament : undefined,
    'data-season-effects': appearance.motion && season.particles !== 'none' ? season.particles : undefined,
    'data-season-accents': appearance.accents && appearance.preset !== 'standard' ? 'true' : undefined,
    style: {
      '--season-accent': season.accent, '--season-surface': season.surface, '--season-label': season.labelColor,
    } as CSSProperties,
  };
}
