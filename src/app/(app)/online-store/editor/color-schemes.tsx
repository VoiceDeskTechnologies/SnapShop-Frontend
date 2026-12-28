'use client';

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
  return <section className="space-y-2">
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
