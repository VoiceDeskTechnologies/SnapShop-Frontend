'use client';

import { storefrontColorPresets } from '@/lib/storefront-color-schemes';
import { type StorefrontAppearance, type StorefrontColorScheme } from '@/lib/hyperion';

export function ColorSchemes({ appearance, change }: { appearance: StorefrontAppearance; change: (schemes: StorefrontColorScheme[]) => void }) {
  const schemes = appearance.colorSchemes ?? [];
  const colors = [
    { key: 'background', label: 'Background' }, { key: 'text', label: 'Text' },
    { key: 'accent', label: 'Accent' }, { key: 'buttonText', label: 'Button text' },
  ] as const;
  function update(id: string, patch: Partial<StorefrontColorScheme>) {
    change(schemes.map(scheme => scheme.id === id ? { ...scheme, ...patch } : scheme));
  }
  return <section className="space-y-3">
    <div className="grid grid-cols-2 gap-2">
      {storefrontColorPresets.map(scheme => <article key={scheme.id} className="space-y-2 overflow-hidden rounded-md border border-gray-200 p-2"
        style={{ backgroundColor: scheme.background, color: scheme.text }}>
        <h3 className="text-xs font-semibold">{scheme.name}</h3>
        <div className="flex gap-1" aria-hidden="true">{colors.map(({ key }) =>
          <span key={key} className="size-4 rounded-sm border border-black/15" style={{ backgroundColor: scheme[key] }}/>)}</div>
        <button type="button" aria-label={'Customize ' + scheme.name} disabled={schemes.length >= 8}
          className="rounded px-2 py-1 text-[11px] font-semibold disabled:opacity-50"
          style={{ backgroundColor: scheme.accent, color: scheme.buttonText }}
          onClick={() => change([...schemes, { ...scheme, id: crypto.randomUUID(), name: scheme.name + ' Custom' }])}>Customize</button>
      </article>)}
    </div>
    {schemes.map((scheme, index) => <details key={scheme.id} className="rounded border border-gray-200 bg-white p-2">
      <summary className="cursor-pointer text-xs font-semibold">{scheme.name || 'Scheme ' + (index + 1)}</summary>
      <label className="mt-2 block text-xs">Name<input className="mt-1 w-full rounded border border-gray-200 p-2" value={scheme.name} maxLength={60} onChange={event => update(scheme.id, { name: event.target.value })}/></label>
      <div className="my-2 grid grid-cols-2 gap-2">{colors.map(({ key, label }) => <label key={key} className="flex items-center gap-1 text-xs">
        <input type="color" value={scheme[key]} onChange={event => update(scheme.id, { [key]: event.target.value })}/>{label}
      </label>)}</div>
      <button type="button" className="text-xs text-red-700 hover:underline" onClick={() => change(schemes.filter(item => item.id !== scheme.id))}>Remove scheme</button>
    </details>)}
    <button type="button" disabled={schemes.length >= 8} className="rounded border border-gray-200 px-2 py-1 text-xs disabled:opacity-40" onClick={() => change([...schemes, {
      id: crypto.randomUUID(), name: 'Scheme ' + (schemes.length + 1), background: appearance.backgroundColor, text: appearance.textColor,
      accent: appearance.accentColor, buttonText: appearance.buttonTextColor,
    }])}>Add color scheme</button>
  </section>;
}
