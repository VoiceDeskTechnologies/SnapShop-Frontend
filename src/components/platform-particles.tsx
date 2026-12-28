import type { CSSProperties } from 'react';
import type { Effect } from '@/lib/platform-presentation';

export function PlatformParticles({ effect, count = 14 }: { effect: Effect; count?: number }) {
  if (effect === 'none') return null;
  return <div className="platform-particles" data-effect={effect} aria-hidden="true">
    {Array.from({ length: count }, (_, index) => <i key={index} style={{
      '--particle-left': ((index * 71 + 13) % 97) + '%',
      '--particle-delay': -(index * 1.3 % 9) + 's',
      '--particle-duration': (7 + index % 5) + 's',
      '--particle-size': (3 + index % 5) + 'px',
      '--particle-sway': (index % 2 ? -1 : 1) * (18 + index * 3) + 'px',
    } as CSSProperties}/>)}
  </div>;
}
