'use client';

import { useState } from 'react';
import { MoonStar, Paintbrush, Sparkles } from 'lucide-react';
import { savePlatformAppearance } from '@/app/admin/actions';
import { SnapShopLogo } from '@/components/brand/snapshop-logo';
import { PlatformParticles } from '@/components/platform-particles';
import { platformSeasonAttributes } from '@/lib/platform-season';
import { seasonPresets, type PlatformAppearance } from '@/lib/platform-presentation';

export function PlatformAppearanceEditor({ initial }: { initial: PlatformAppearance }) {
  const [appearance, setAppearance] = useState(initial);
  const season = seasonPresets[appearance.preset];
  const attributes = platformSeasonAttributes(appearance);
  return <form action={savePlatformAppearance} className="grid items-start gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(290px,.8fr)]">
    <input type="hidden" name="preset" value={appearance.preset}/>
    <div className="space-y-4">
      <section className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
        <h2 className="flex items-center gap-2 font-semibold"><Paintbrush size={17}/>Seasonal presets</h2>
        <p className="mt-1 text-sm text-stone-600">Add seasonal accents to the platform admin and merchant dashboards.</p>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">{Object.entries(seasonPresets).map(([id, preset]) => <button key={id} type="button"
          aria-pressed={appearance.preset === id} onClick={() => setAppearance(value => ({ ...value, preset: id as PlatformAppearance['preset'] }))}
          className="flex items-start gap-2.5 rounded-lg border border-stone-200 p-3 text-left aria-pressed:ring-2 aria-pressed:ring-brand-600"
          style={{ backgroundColor: preset.surface, color: preset.labelColor }}>
          <span className="mt-0.5 size-4 shrink-0 rounded-full border border-current" style={{ backgroundColor: preset.accent }} aria-hidden="true"/>
          <span><strong className="block text-sm">{preset.label}</strong><span className="mt-1 block text-xs leading-4">{preset.detail}</span></span>
        </button>)}</div>
      </section>
      <section className="space-y-3 rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5">
        <h2 className="flex items-center gap-2 font-semibold"><Sparkles size={17}/>Decorations</h2>
        {([{ key: 'ornament', label: 'Decorate the SnapShop logo' }, { key: 'motion', label: 'Show moving decorations and button effects' }, { key: 'accents', label: 'Apply seasonal accents to the workspace' }] as const).map(({ key, label }) =>
          <label className="flex items-center justify-between gap-3 border-b border-stone-100 pb-3 text-sm last:border-b-0" key={key}>
            {label}<input type="checkbox" name={key} checked={appearance[key]} onChange={event => setAppearance(value => ({ ...value, [key]: event.target.checked }))} className="size-4 accent-brand-700"/>
          </label>)}
        <button className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-brand-foreground">Save platform appearance</button>
      </section>
    </div>
    <aside className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm lg:sticky lg:top-5">
      <div className="mb-3 flex items-center gap-2 text-sm font-semibold"><MoonStar size={17}/>Live workspace preview</div>
      <section {...attributes} className="platform-season-preview relative isolate overflow-hidden rounded-lg border border-stone-200 bg-stone-50 text-stone-900">
        <header className="platform-season-surface relative flex min-h-14 items-center gap-2 border-b border-stone-200 bg-white px-3">
          <SnapShopLogo markClassName="grid size-8 place-items-center rounded-md bg-brand-500 text-brand-foreground" wordmarkClassName="text-sm font-extrabold"/>
          {appearance.motion && <PlatformParticles effect={season.particles} count={9}/>}
        </header>
        <div className="space-y-3 p-4"><div className="flex items-center justify-between gap-2"><h3 className="font-semibold">Your workspace</h3><span className="platform-season-label rounded-full bg-stone-100 px-2 py-1 text-[11px]">{season.label}</span></div>
          <div className="rounded-lg border border-stone-200 bg-white p-3 text-xs text-stone-600">Overview</div>
          <span className="platform-season-primary inline-block rounded-lg bg-brand-500 px-3 py-2 text-xs font-semibold text-brand-foreground">Create product</span>
        </div>
      </section>
    </aside>
  </form>;
}
