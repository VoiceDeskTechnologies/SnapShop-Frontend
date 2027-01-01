'use client';

import Image from 'next/image';
import { useId, useState } from 'react';
import { AlignCenter, AlignLeft, AlignRight, Database, Pipette } from 'lucide-react';
import { RichTextField } from '@/components/storefront/rich-text-field';
import { StorefrontMediaField } from '@/components/storefront/storefront-media-field';
import { storefrontVideoEmbed } from '@/lib/storefront-video';
import type { SettingSchema } from '@/lib/theme-setting-schema';
import { bindingKey, type ThemeSource } from '@/lib/theme-sources';

export type SettingValue = string | number | boolean;
export type EditorSetting = SettingSchema;
export type SettingChoice = { label: string; value: string; group?: string; swatches?: string[] };
export type SettingResources = Record<string, SettingChoice[]>;

type Override = { label: string; type?: string; options?: string[] };
const inputClass = 'mt-1 block w-full rounded-lg border border-[#d9d6d3] bg-white px-2.5 py-2 text-sm outline-none focus:border-[#ef8a6c]';
const smallButton = 'rounded border border-gray-200 px-2 py-1 text-xs hover:bg-gray-50';

function ResourcePicker({ label, value, options, multiple, limit, change }: {
  label: string; value: string; options: SettingChoice[]; multiple?: boolean; limit: number; change: (value: string) => void;
}) {
  const [query, setQuery] = useState('');
  const selected = value.split('\n').filter(Boolean);
  const matching = options.filter(option => option.label.toLowerCase().includes(query.trim().toLowerCase()));
  return <details className="mt-1 rounded-lg border border-gray-200 bg-white p-2">
    <summary className="cursor-pointer">{selected.length ? selected.map(item => options.find(option => option.value === item)?.label ?? item).join(', ') : 'Choose ' + label.toLowerCase()}</summary>
    <input type="search" aria-label={'Search ' + label.toLowerCase()} className={inputClass} placeholder="Search" value={query} onChange={event => setQuery(event.target.value)}/>
    <div className="mt-1 max-h-48 overflow-auto">
      {matching.map(option => <button key={option.value} type="button" aria-pressed={selected.includes(option.value)} className="block w-full rounded p-2 text-left hover:bg-gray-50 aria-pressed:bg-[#fff1ec] disabled:opacity-40"
        disabled={Boolean(multiple && selected.length >= limit && !selected.includes(option.value))}
        onClick={() => change(multiple ? (selected.includes(option.value) ? selected.filter(item => item !== option.value) : [...selected, option.value]).join('\n') : option.value)}>{option.label}</button>)}
      {!matching.length && <p className="p-2 text-gray-500">No matching resources.</p>}
    </div>
    {selected.length > 0 && <button type="button" className={smallButton} onClick={() => change('')}>Clear selection</button>}
  </details>;
}

function ColorControl({ label, value, change, alpha }: { label: string; value: string; change: (value: string) => void; alpha: boolean }) {
  const [recent, setRecent] = useState<string[]>([]);
  const expanded = /^#[0-9a-f]{3}$/i.test(value) ? '#' + [...value.slice(1)].map(digit => digit.repeat(2)).join('') : value;
  const hex = /^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(expanded) ? expanded.slice(0, 7) : '#000000';
  const opacity = expanded.length === 9 ? Math.round(parseInt(expanded.slice(7), 16) / 255 * 100) : 100;
  const eyedropper = typeof window === 'undefined' ? undefined : (window as Window & {
    EyeDropper?: new () => { open: () => Promise<{ sRGBHex: string }> };
  }).EyeDropper;
  function remember(color: string) {
    if (/^#[0-9a-f]{6}([0-9a-f]{2})?$/i.test(color)) setRecent(items => [color, ...items.filter(item => item !== color)].slice(0, 6));
  }
  return <div>
    <div className="flex items-center gap-2">
      <input type="color" aria-label={label + ' picker'} value={hex} className="mt-1 size-9 shrink-0 rounded border border-gray-200 bg-white" onChange={event => change(event.target.value)} onBlur={() => remember(value)}/>
      {alpha && <input aria-label={label} value={value} placeholder="#000000 or rgba(0,0,0,1)" className={inputClass} onChange={event => change(event.target.value)} onBlur={() => remember(value)}/>}
      {!alpha && <output>{hex}</output>}
      {eyedropper && <button type="button" className={smallButton} aria-label="Pick a color from the screen" onClick={() => {
        void new eyedropper().open().then(result => { change(result.sRGBHex); remember(result.sRGBHex); }).catch(() => {});
      }}><Pipette size={14}/></button>}
    </div>
    {alpha && <label className="mt-2 flex items-center gap-2">Opacity<input type="range" min="0" max="100" value={opacity} onChange={event => change(hex + Math.round(Number(event.target.value) * 255 / 100).toString(16).padStart(2, '0'))}/><output>{opacity}%</output></label>}
    {recent.length > 0 && <div className="mt-2 flex gap-1">{recent.map(color => <button key={color} type="button" className="size-5 rounded border border-gray-300" aria-label={'Use ' + color} style={{ backgroundColor: color }} onClick={() => change(color)}/>)}</div>}
  </div>;
}

function GradientControl({ value, change }: { value: string; change: (value: string) => void }) {
  const [first = '#ffffff', last = '#111111'] = value.match(/#[0-9a-f]{6}/gi) ?? [];
  const radial = value.startsWith('radial');
  const angle = Number(value.match(/(\d+)deg/)?.[1] ?? 90);
  function build(isRadial: boolean, degrees: number, from: string, to: string) {
    change(isRadial ? `radial-gradient(circle, ${from}, ${to})` : `linear-gradient(${degrees}deg, ${from}, ${to})`);
  }
  return <div className="space-y-2">
    <select aria-label="Gradient shape" className={inputClass} value={radial ? 'radial' : 'linear'} onChange={event => build(event.target.value === 'radial', angle, first, last)}><option value="linear">Linear</option><option value="radial">Radial</option></select>
    <div className="flex gap-2"><input aria-label="Start color" type="color" value={first} onChange={event => build(radial, angle, event.target.value, last)}/><input aria-label="End color" type="color" value={last} onChange={event => build(radial, angle, first, event.target.value)}/></div>
    {!radial && <label>Angle <input type="range" min="0" max="360" value={angle} onChange={event => build(false, Number(event.target.value), first, last)}/> {angle}°</label>}
    {value && <div className="h-8 rounded" style={{ backgroundImage: value }}/>}
    {value && <button type="button" className={smallButton} onClick={() => change('')}>Clear gradient</button>}
  </div>;
}

const resourceType: Record<string, string> = { product_list: 'product', collection_list: 'collection', link_list: 'menu', menu: 'menu', product: 'product', collection: 'collection', blog: 'blog', article: 'article', page: 'page' };
const fontChoices = [{ value: 'sans', label: 'Sans serif' }, { value: 'serif', label: 'Serif' }, { value: 'display', label: 'Condensed display' }, { value: 'grotesk', label: 'Heavy grotesk' }, { value: 'rounded', label: 'Rounded' }, { value: 'mono', label: 'Monospace' }];
const fontFamilies: Record<string, string> = { sans: 'Arial, sans-serif', serif: 'Georgia, serif', display: 'Impact, sans-serif', grotesk: 'Arial Black, sans-serif', rounded: 'Trebuchet MS, sans-serif', mono: 'Courier New, monospace' };

export function ContractSettingFields({ definitions, values, labelOverrides, resources = {}, sources = [], onChange, onReset }: {
  definitions: EditorSetting[];
  values: Record<string, SettingValue | undefined>;
  labelOverrides?: Map<string, Override>;
  resources?: SettingResources;
  sources?: ThemeSource[];
  onChange: (id: string, value: SettingValue) => void;
  onReset?: (id: string) => void;
}) {
  const formId = useId();
  return <div className="space-y-3">{definitions.map(definition => {
    const { id, validation } = definition;
    const condition = definition.visible_if ?? definition.visibleWhen;
    if (condition && !Object.is(values[condition.setting] ?? definitions.find(field => field.id === condition.setting)?.default, condition.equals)) return null;
    const override = labelOverrides?.get(id);
    const type = override?.type ?? definition.type;
    const label = override?.label ?? definition.label;
    const value = values[id] ?? definition.default ?? '';
    const text = String(value);
    const change = (next: SettingValue) => onChange(id, next);
    const choice = definition.options?.map(option => ({ ...option, value: String(option.value) })) ?? override?.options?.map(option => ({ value: option, label: option === 'still' ? 'Static' : option === 'scroll' ? 'Scrolling' : option === '3d' ? '3D model view' : option[0]!.toUpperCase() + option.slice(1), group: undefined }));
    const min = validation?.min ?? definition.min;
    const max = validation?.max ?? definition.max;
    const step = definition.step;
    const isFont = type === 'font' || type === 'font_picker';
    const choices: SettingChoice[] = definition.resource ? [...(choice ?? []), ...(resources[definition.resource] ?? [])] : choice ?? (isFont ? fontChoices : resources[type] ?? []);
    const grouped = new Map<string, SettingChoice[]>();
    for (const option of choices) {
      const group = 'group' in option && typeof option.group === 'string' ? option.group : '';
      grouped.set(group, [...(grouped.get(group) ?? []), option]);
    }
    if (type === 'header') return <h3 key={id} className="border-t border-gray-200 pt-3 text-sm font-semibold">{label}</h3>;
    if (type === 'paragraph') return <p key={id} className="text-xs text-gray-600">{definition.helpText ?? label}</p>;
    let control;
    switch (type) {
      case 'toggle': case 'checkbox':
        control = <label className="flex items-center justify-between rounded-lg border border-gray-200 bg-white px-3 py-2 text-xs font-medium">{label}<input type="checkbox" role="switch" checked={value === true} onChange={event => change(event.target.checked)} className="accent-[#ef8a6c]"/></label>;
        break;
      case 'segmented': case 'radio':
        control = <div className="mt-1 grid gap-1">{choices.map(option => <label key={option.value} className="flex items-center gap-2"><input name={formId + id} type="radio" checked={text === option.value} onChange={() => change(option.value)}/>{option.label}</label>)}</div>;
        break;
      case 'select': case 'font': case 'font_picker': case 'color_scheme': {
        const swatches = type === 'color_scheme' ? choices.find(option => option.value === text)?.swatches : undefined;
        control = <><select aria-label={label} className={inputClass} style={isFont ? { fontFamily: fontFamilies[text] } : undefined} value={text} onChange={event => {
            const selected = definition.options?.find(option => String(option.value) === event.target.value)?.value;
            change(typeof selected === 'number' || typeof selected === 'boolean' ? selected : event.target.value);
          }}>
          {!choices.some(option => option.value === text) && <option value={text}>{text || 'Select'}</option>}
          {[...grouped].map(([group, options]) => group ? <optgroup key={group} label={group}>{options.map(option => <option key={option.value} value={option.value}>{option.label}</option>)}</optgroup> : options.map(option => <option key={option.value} value={option.value}>{option.label}</option>))}
        </select>
          {swatches && <div className="mt-2 flex gap-1.5" aria-hidden="true">{swatches.map((color, index) =>
            <span key={index} className="size-5 rounded border border-gray-200" style={{ backgroundColor: color }}/>)}</div>}
        </>;
        break;
      }
      case 'alignment': case 'text_alignment':
        control = <div className="mt-1 flex gap-1">{([['left', AlignLeft], ['center', AlignCenter], ['right', AlignRight]] as const).map(([direction, Icon]) => <button key={direction} type="button" className={smallButton + ' aria-pressed:bg-[#fff1ec]'} aria-label={'Align ' + direction} aria-pressed={text === direction} onClick={() => change(direction)}><Icon size={16}/></button>)}</div>;
        break;
      case 'range': case 'number': case 'spacing':
        control = <div className="flex items-center gap-2">
          {type === 'range' && <input aria-label={label + ' slider'} className="min-w-0 flex-1 accent-[#ef8a6c]" type="range" value={text} min={min} max={max} step={step} onChange={event => change(Number(event.target.value))}/>}
          <input aria-label={label} className={inputClass + (type === 'range' ? ' max-w-20' : '')} type="number" min={min} max={max} step={step ?? 'any'} value={text}
            onChange={event => { const number = event.target.valueAsNumber; if (Number.isFinite(number)) change(Math.min(max ?? Infinity, Math.max(min ?? -Infinity, number))); }}
            onBlur={event => { const number = event.target.valueAsNumber; if (Number.isFinite(number)) change(Math.min(max ?? Infinity, Math.max(min ?? -Infinity, number))); }}/>
          {definition.unit && <span>{definition.unit}</span>}
        </div>;
        break;
      case 'color':
        control = <ColorControl label={label} value={text} change={change} alpha={definition.limit !== 1}/>;
        break;
      case 'color_background':
        control = <GradientControl value={text} change={change}/>;
        break;
      case 'focal_point': {
        const image = String(values.imageUrl ?? '');
        const [x = 50, y = 50] = text.split(' ').map(Number);
        const horizontal = text ? x : 50;
        const vertical = text ? y : 50;
        if (!/^(https?:\/\/|\/(?![\\/]))/i.test(image)) return null;
        control = <button type="button" className="relative mt-1 block w-full touch-none overflow-hidden rounded border border-gray-200"
          aria-label={label + '. Use arrow keys to move the focal point.'}
          onKeyDown={event => {
            const delta = { ArrowLeft: [-2, 0], ArrowRight: [2, 0], ArrowUp: [0, -2], ArrowDown: [0, 2] }[event.key];
            if (!delta) return;
            event.preventDefault();
            change(Math.min(100, Math.max(0, horizontal + delta[0]!)) + ' ' + Math.min(100, Math.max(0, vertical + delta[1]!)));
          }}
          onPointerDown={event => {
            const rect = event.currentTarget.getBoundingClientRect();
            change(Math.round((event.clientX - rect.left) * 100 / rect.width) + ' ' + Math.round((event.clientY - rect.top) * 100 / rect.height));
          }}
          onPointerMove={event => {
            if (event.buttons !== 1) return;
            const rect = event.currentTarget.getBoundingClientRect();
            change(Math.round((event.clientX - rect.left) * 100 / rect.width) + ' ' + Math.round((event.clientY - rect.top) * 100 / rect.height));
          }}>
          <Image src={image} width={480} height={270} unoptimized alt="" draggable={false} className="pointer-events-none h-auto w-full"/>
          <span aria-hidden="true" className="pointer-events-none absolute size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-[#cf6244] shadow" style={{ left: horizontal + '%', top: vertical + '%' }}/>
        </button>;
        break;
      }
      case 'image': case 'image_picker': case 'video':
        control = <StorefrontMediaField label={label} multiple={definition.multiple} mediaType={type === 'video' ? 'video' : 'image'} value={text} onChange={change}/>;
        break;
      case 'url':
        control = <><input aria-label={label} className={inputClass} value={text} placeholder={definition.placeholder ?? 'Paste a URL'} onChange={event => change(event.target.value)}/>{resources.url?.length ? <ResourcePicker label="Internal link" value={text} options={resources.url} limit={1} change={change}/> : null}</>;
        break;
      case 'video_url':
        control = <><input aria-label={label} type="url" className={inputClass} value={text} placeholder="YouTube or Vimeo URL" onChange={event => change(event.target.value)}/>{text && !storefrontVideoEmbed(text) && <p role="alert" className="mt-1 text-red-700">Enter an HTTPS YouTube or Vimeo URL.</p>}</>;
        break;
      case 'dynamic_source': {
        const compatible = sources.filter(source => definition.dynamicSources?.includes(source.group) && (!definition.sourcePrefix || source.id.startsWith(definition.sourcePrefix)) && source.types.includes('text'));
        control = <select aria-label={label} className={inputClass} value={text} onChange={event => change(event.target.value)}>
          <option value="">Use fallback content</option>
          {text && !compatible.some(source => source.id === text) && <option value={text}>Unavailable source</option>}
          {compatible.map(source => <option key={source.id} value={source.id}>{source.label}</option>)}
        </select>;
        break;
      }
      case 'richtext': case 'inline_richtext':
        control = <RichTextField label={label} value={text} inline={type === 'inline_richtext'} change={change}/>;
        break;
      case 'textarea': case 'html': case 'liquid': case 'css':
        control = <textarea aria-label={label} rows={id === 'items' ? 5 : 4} className={inputClass + (['html', 'liquid', 'css'].includes(type) ? ' font-mono' : '')} value={text} maxLength={validation?.maxLength} placeholder={definition.placeholder} onChange={event => change(event.target.value)}/>;
        break;
      default: {
        const resource = resourceType[type];
        control = resource ? <ResourcePicker label={label} value={text} options={resources[resource] ?? []} multiple={type.endsWith('_list') && type !== 'link_list'} limit={definition.limit ?? 24} change={change}/>
          : <input aria-label={label} type={type === 'datetime' ? 'datetime-local' : 'text'} className={inputClass} maxLength={validation?.maxLength} placeholder={definition.placeholder} value={text} onChange={event => change(event.target.value)}/>;
      }
    }
    const sourcesForField = sources.filter(source => definition.dynamicSources?.includes(source.group) && source.types.includes(type));
    return <div key={id} className="text-xs font-medium">
      {!['image', 'image_picker', 'video', 'checkbox', 'toggle'].includes(type) && <span>{label}</span>}
      {(sourcesForField.length > 0 || values[bindingKey(id)]) && <details className="my-1 rounded border border-gray-200 bg-white p-2">
        <summary className="cursor-pointer"><Database className="mr-1 inline" size={13}/>{values[bindingKey(id)] ? 'Dynamic source connected' : 'Connect dynamic source'}</summary>
        <select aria-label={label + ' dynamic source'} className={inputClass} value={String(values[bindingKey(id)] ?? '')} onChange={event => onChange(bindingKey(id), event.target.value)}>
          <option value="">Static value</option>
          {values[bindingKey(id)] && !sourcesForField.some(source => source.id === values[bindingKey(id)]) && <option value={String(values[bindingKey(id)])}>Unavailable source</option>}
          {sourcesForField.map(source => <option key={source.id} value={source.id}>{source.label}</option>)}
        </select>
        {values[bindingKey(id)] && <p className="mt-1 text-gray-600">The field below is used as the fallback.</p>}
      </details>}
      {control}
      {definition.resettable && values[id] !== undefined && onReset && <button type="button" className={smallButton} onClick={() => onReset(id)}>Reset {label.toLowerCase()}</button>}
      {definition.helpText && <p className="mt-1 text-[11px] font-normal text-gray-600">{definition.helpText}</p>}
    </div>;
  })}</div>;
}
