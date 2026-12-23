'use client';

import { createElement, useEffect, useState } from 'react';

export function ProductModelViewer({ src, alt, poster }: { src: string; alt: string; poster?: string | null }) {
  const [ready, setReady] = useState(false);
  useEffect(() => { let active = true; import('@google/model-viewer').then(() => { if (active) setReady(true); }).catch(() => {}); return () => { active = false; }; }, []);
  if (!ready) return <div className="ssc-pdp-model-loading" role="status">Loading interactive 3D preview…</div>;
  return createElement('model-viewer', {
    src, alt, poster: poster || undefined, 'camera-controls': '', 'touch-action': 'pan-y', 'auto-rotate': '',
    'shadow-intensity': '0.8', 'ar': '', style: { display: 'block', width: '100%', height: 'min(68vw, 540px)', minHeight: 300, background: '#f5f3f0', borderRadius: 12 },
  } as never);
}
