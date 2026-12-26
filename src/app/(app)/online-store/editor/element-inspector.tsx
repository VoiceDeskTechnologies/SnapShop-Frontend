import { ArrowLeft, RotateCcw } from 'lucide-react';
import { StorefrontMediaField } from '@/components/storefront/storefront-media-field';
import { editableElements, elementFonts, elementLabels, elementLimits, elementPrefix, type Device, type ElementKey } from '@/lib/storefront-elements';
import type { StorefrontSection } from '@/lib/storefront-sections';

type Settings = StorefrontSection['settings'];
const field = 'mt-1 min-h-10 w-full rounded-lg border border-gray-200 bg-white px-2 py-2 text-sm';

export function ElementPicker({ section, current, select }: {
  section: StorefrontSection; current?: ElementKey; select: (key: ElementKey) => void;
}) {
  const keys = editableElements(section.type);
  if (!keys.length) return null;
  return <div className="flex flex-wrap gap-1" role="group" aria-label="Edit individual elements">
    {keys.map(key => <button key={key} type="button" aria-pressed={key === current} onClick={() => select(key)}
      className="min-h-10 rounded-lg border border-gray-200 bg-white px-3 text-xs font-medium aria-pressed:border-brand-500 aria-pressed:bg-brand-100">
      {elementLabels[key]}
    </button>)}
  </div>;
}

export function ElementInspector({ section, current, select, device, setDevice, change, replace }: {
  section: StorefrontSection; current: ElementKey; select: (key?: ElementKey) => void;
  device: Device; setDevice: (device: Device) => void;
  change: (key: string, value: string | number) => void; replace: (settings: Settings) => void;
}) {
  const prefix = elementPrefix(current, device);
  const settings = section.settings;
  const reset = (key?: string) => replace(Object.fromEntries(Object.entries(settings)
    .filter(([name]) => key ? name !== prefix + key : !name.startsWith(prefix))));
  function choice(key: string, label: string, values: string[]) {
    return <label className="block">{label}
      <select className={field} value={String(settings[prefix + key] ?? '')}
        onChange={event => event.target.value ? change(prefix + key, event.target.value) : reset(key)}>
        <option value="">Theme default</option>
        {values.map(value => <option key={value} value={value}>{value[0]!.toUpperCase() + value.slice(1)}</option>)}
      </select>
    </label>;
  }
  function number(key: keyof typeof elementLimits, label: string) {
    const [min, max] = elementLimits[key];
    return <label>{label}
      <input className={field} type="number" min={min} max={max} placeholder="Auto"
        value={String(settings[prefix + key] ?? '')}
        onChange={event => event.target.value === '' ? reset(key) : change(prefix + key, Math.min(max, Math.max(0, event.target.valueAsNumber)))}
        onBlur={event => { if (event.target.value && event.target.valueAsNumber < min) change(prefix + key, min); }}/>
    </label>;
  }
  function color(key: string, label: string) {
    return <label className="flex items-center justify-between gap-2">{label}
      <input type="color" className="h-10 w-16 cursor-pointer" value={String(settings[prefix + key] ?? '#202124')}
        onChange={event => change(prefix + key, event.target.value)}/>
    </label>;
  }
  function content(key: string, label: string) {
    return <label className="block">{label}<input className={field} value={String(settings[key] ?? '')} maxLength={2000}
      onChange={event => change(key, event.target.value)}/></label>;
  }
  return <div className="space-y-4 text-xs font-medium">
    <button type="button" className="flex min-h-10 items-center gap-2" onClick={() => select()}><ArrowLeft size={16}/>Section settings</button>
    <ElementPicker section={section} current={current} select={select}/>
    <fieldset className="space-y-3">
      <legend className="text-sm font-semibold">Content on all devices</legend>
      {current === 'imageUrl' ? <>
        <StorefrontMediaField label="Image" value={String(settings.imageUrl ?? '')} onChange={value => change('imageUrl', value)}/>
        {content('imageAlt', 'Image description')}
      </> : current === 'text' ? <label className="block">Description<textarea className={field} rows={4}
        value={String(settings.text ?? '')} maxLength={2000} onChange={event => change('text', event.target.value)}/></label>
        : content(current, elementLabels[current])}
      {current === 'buttonText' && content('buttonUrl', 'Destination')}
    </fieldset>
    <fieldset className="space-y-3 border-t border-gray-200 pt-3">
      <legend className="text-sm font-semibold">Device styling</legend>
      <div className="flex rounded-lg bg-gray-100 p-1">
        {(['desktop','tablet','mobile'] as const).map(value => <button type="button" key={value}
          aria-pressed={value === device} onClick={() => setDevice(value)}
          className="min-h-10 flex-1 rounded-md capitalize aria-pressed:bg-white aria-pressed:shadow-sm">{value}</button>)}
      </div>
      {current === 'imageUrl' ? <>
        {choice('fit', 'Image fit', ['cover','contain'])}
        {choice('position', 'Focal point', ['center','left','right','top','bottom'])}
        {number('radius', 'Corner radius (px)')}
      </> : <>
        {choice('font', 'Typeface', Object.keys(elementFonts))}
        <div className="grid grid-cols-2 gap-2">
          {number('size', 'Size (px)')}{number('weight', 'Weight')}
          {number('line', 'Line height (%)')}{number('spacing', 'Tracking (px)')}
        </div>
        {color('color', 'Text color')}
        {current === 'buttonText' ? <>
          {color('background', 'Button color')}
          <div className="grid grid-cols-2 gap-2">{number('padding', 'Padding (px)')}{number('radius', 'Radius (px)')}</div>
        </> : <>{choice('align', 'Alignment', ['left','center','right'])}{number('width', 'Content width (%)')}</>}
      </>}
      <button type="button" className="flex min-h-10 items-center gap-2 text-brand-700" onClick={() => reset()}>
        <RotateCcw size={14}/>Reset {device} styling
      </button>
    </fieldset>
  </div>;
}
