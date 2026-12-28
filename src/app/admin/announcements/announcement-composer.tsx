'use client';

import { useState } from 'react';
import { Eye, Layers2, Megaphone, PanelTop, Square } from 'lucide-react';
import { createAnnouncement } from '@/app/admin/actions';
import { AnnouncementArtwork, AnnouncementDialog, AnnouncementStrip } from '@/components/platform-announcement-visuals';
import { defaultAnnouncementPresentation, popupPresets, type AnnouncementPresentation, type PlatformAnnouncement } from '@/lib/platform-presentation';

export type AnnouncementRecord = PlatformAnnouncement & { audience: string; target_ids: string[]; active: boolean };
export type AnnouncementTargets = { merchants: { id: string; email: string; full_name: string | null }[]; plans: { id: string; name: string }[] };
const input = 'mt-1.5 block w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100';
const panel = 'space-y-4 rounded-xl border border-stone-200 bg-white p-4 shadow-sm sm:p-5';
const layouts = [
  { key: 'bar', label: 'Announcement bar', Icon: PanelTop },
  { key: 'popup', label: 'Pop-up', Icon: Square },
  { key: 'both', label: 'Bar and pop-up', Icon: Layers2 },
] as const;

function jamaicaTime(value?: string | null) {
  return value ? new Date(new Date(value).getTime() - 5 * 60 * 60 * 1000).toISOString().slice(0, 16) : '';
}

export function AnnouncementComposer({ item, targets }: { item?: AnnouncementRecord; targets: AnnouncementTargets | null }) {
  const [title, setTitle] = useState(item?.title ?? '');
  const [message, setMessage] = useState(item?.message ?? '');
  const [kind, setKind] = useState(item?.kind ?? 'info');
  const [audience, setAudience] = useState(item?.audience ?? 'all');
  const [design, setDesign] = useState(item?.presentation ?? defaultAnnouncementPresentation);
  const [previewOpen, setPreviewOpen] = useState(false);
  const bar = design.placement !== 'popup';
  const popup = design.placement !== 'bar';
  const sample: PlatformAnnouncement = {
    id: 'preview', title: title || 'Your announcement', message: message || 'Write a message to preview it here.',
    kind, dismissible: true, starts_at: '', expires_at: null, presentation: design,
  };
  function update<K extends keyof AnnouncementPresentation>(key: K, value: AnnouncementPresentation[K]) {
    setDesign(current => ({ ...current, [key]: value }));
  }
  function choosePreset(key: keyof typeof popupPresets) {
    const { background, text, accent, effect } = popupPresets[key];
    setDesign(current => ({ ...current, popupPreset: key, background, text, accent, effect }));
  }
  return <form action={createAnnouncement} className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(320px,1fr)]">
    <input type="hidden" name="id" value={item?.id ?? ''}/>
    {Object.entries(design).map(([key, value]) => <input key={key} type="hidden" name={key} value={value}/>)}
    <div className="space-y-4">
      <section className={panel}>
        <h2 className="font-semibold text-stone-900">Message</h2>
        <label className="block text-sm font-medium">Title<input className={input} value={title} onChange={event => setTitle(event.target.value)} name="title" maxLength={160} required/></label>
        <label className="block text-sm font-medium">Message<textarea className={input} value={message} onChange={event => setMessage(event.target.value)} name="message" rows={4} maxLength={5000} required/></label>
        <label className="block text-sm font-medium">Notice type<select className={input} name="kind" value={kind} onChange={event => setKind(event.target.value)}>
          <option value="info">Information</option><option value="success">Success</option><option value="warning">Warning</option><option value="critical">Critical</option>
        </select></label>
      </section>
      <section className={panel}>
        <h2 className="font-semibold text-stone-900">Display and design</h2>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3" aria-label="Announcement placement">
          {layouts.map(({ key, label, Icon }) => <button type="button" key={key} aria-pressed={design.placement === key}
            onClick={() => update('placement', key)} className="flex min-h-12 items-center gap-2 rounded-lg border border-stone-200 p-2 text-left text-sm hover:bg-stone-50 aria-pressed:border-brand-600 aria-pressed:bg-brand-50"><Icon size={17}/>{label}</button>)}
        </div>
        {bar && <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium">Bar motion<select className={input} value={design.barMotion} onChange={event => update('barMotion', event.target.value as AnnouncementPresentation['barMotion'])}>
            <option value="still">Still</option><option value="scroll">Continuous scroll</option><option value="bounce">Bouncing letters</option><option value="glow">Soft flash</option>
          </select></label>
          {design.barMotion !== 'still' && <label className="block text-sm font-medium">Scroll loop · {design.speed}s<input type="range" className="mt-4 block w-full accent-brand-700" min={8} max={45} value={design.speed} onChange={event => update('speed', Number(event.target.value))}/></label>}
        </div>}
        <div>
          <div className="mb-2 flex items-center justify-between gap-2"><h3 className="text-sm font-semibold">Design presets</h3>{(kind === 'critical' || kind === 'warning') && <span className="text-xs text-stone-500">Suggested · Service bulletin</span>}{kind === 'success' && <span className="text-xs text-stone-500">Suggested · Milestone</span>}</div>
          <div className="grid gap-2 sm:grid-cols-2">{Object.entries(popupPresets).map(([id, preset]) => <button type="button" key={id}
            aria-pressed={design.popupPreset === id} onClick={() => choosePreset(id as keyof typeof popupPresets)}
            style={{ backgroundColor: preset.background, color: preset.text }} className="rounded-lg border border-stone-200 p-3 text-left aria-pressed:ring-2 aria-pressed:ring-brand-600">
            <strong className="block text-sm">{preset.label}</strong><span className="mt-1 block text-xs leading-4">{preset.detail}</span></button>)}</div>
        </div>
        {popup && <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium">Pop-up graphics<select className={input} value={design.effect} onChange={event => update('effect', event.target.value as AnnouncementPresentation['effect'])}>
            <option value="none">No particles</option><option value="ribbons">Falling ribbons</option><option value="sparkles">Rising sparks</option><option value="snow">Falling snow</option>
          </select></label>
          <label className="block text-sm font-medium">Custom artwork URL<input type="url" className={input} value={design.imageUrl} placeholder="https://…" maxLength={2000} onChange={event => update('imageUrl', event.target.value)}/></label>
        </div>}
        <div className="grid grid-cols-3 gap-2">{([{ key: 'background', label: 'Background' }, { key: 'text', label: 'Text' }, { key: 'accent', label: 'Accent' }] as const).map(({ key, label }) =>
          <label key={key} className="block text-xs font-medium">{label}<input type="color" value={design[key]} onChange={event => update(key, event.target.value)} className="mt-1 block h-9 w-full rounded border border-stone-200 bg-white p-1"/></label>)}</div>
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium">Button text<input className={input} value={design.actionLabel} required={Boolean(design.actionUrl)} maxLength={45} onChange={event => update('actionLabel', event.target.value)}/></label>
          <label className="block text-sm font-medium">Button destination<input className={input} value={design.actionUrl} required={Boolean(design.actionLabel)} maxLength={2000} placeholder="/help or https://…" onChange={event => update('actionUrl', event.target.value)}/></label>
        </div>
      </section>
      <section className={panel}>
        <h2 className="font-semibold text-stone-900">Audience and delivery</h2>
        <label className="block text-sm font-medium">Audience<select className={input} name="audience" value={audience} onChange={event => setAudience(event.target.value)}>
          <option value="all">All merchants</option><option value="selected_merchants" disabled={!targets?.merchants.length}>Selected merchants</option><option value="selected_plans" disabled={!targets?.plans.length}>Selected plans</option>
        </select></label>
        {audience === 'selected_merchants' && <label className="block text-sm font-medium">Merchants<select className={input} name="merchantIds" multiple size={5} required defaultValue={item?.target_ids ?? []}>{targets?.merchants.map(merchant => <option key={merchant.id} value={merchant.id}>{merchant.full_name ? merchant.full_name + ' · ' : ''}{merchant.email}</option>)}</select></label>}
        {audience === 'selected_plans' && <label className="block text-sm font-medium">Plans<select className={input} name="planIds" multiple size={4} required defaultValue={item?.target_ids ?? []}>{targets?.plans.map(plan => <option key={plan.id} value={plan.id}>{plan.name}</option>)}</select></label>}
        <div className="grid gap-3 sm:grid-cols-2">
          <label className="block text-sm font-medium">Starts · Jamaica time<input className={input} type="datetime-local" defaultValue={jamaicaTime(item?.starts_at)} name="startsAt"/><span className="text-xs text-stone-500">Leave empty to start immediately.</span></label>
          <label className="block text-sm font-medium">Expires · Jamaica time<input className={input} type="datetime-local" defaultValue={jamaicaTime(item?.expires_at)} name="expiresAt"/></label>
        </div>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-brand-700" name="active" defaultChecked={item?.active ?? true}/>Publish when scheduled</label>
        <label className="flex items-center gap-2 text-sm"><input type="checkbox" className="accent-brand-700" name="dismissible" defaultChecked={item?.dismissible ?? true}/>Allow merchants to dismiss permanently</label>
        <button className="rounded-lg bg-brand-500 px-4 py-2.5 text-sm font-semibold text-brand-foreground">{item ? 'Save announcement' : 'Create announcement'}</button>
      </section>
    </div>
    <aside className="space-y-3 rounded-xl border border-stone-200 bg-stone-50 p-3 sm:p-4 xl:sticky xl:top-5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-sm font-semibold"><Megaphone size={16}/> Merchant preview</h2>
        {popup && <button type="button" onClick={() => setPreviewOpen(true)} className="inline-flex items-center gap-1 rounded-md border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-semibold"><Eye size={14}/>Open pop-up</button>}
      </div>
      {bar && <AnnouncementStrip item={sample} preview/>}
      {popup && <AnnouncementArtwork item={sample} preview/>}
    </aside>
    {previewOpen && popup && <AnnouncementDialog item={sample} preview close={() => setPreviewOpen(false)}/>}
  </form>;
}
