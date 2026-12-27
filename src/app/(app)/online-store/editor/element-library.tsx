import { useState, type ReactNode } from 'react';
import { ArrowLeft, GripVertical, Plus } from 'lucide-react';
import { sectionDesigns, type SectionDesign } from '@/lib/section-designs';
import { storefrontSectionCatalog, type StorefrontSection, type StorefrontSectionType } from '@/lib/storefront-sections';

export const designDragType = 'application/x-snapshop-design';

export function ElementLibrary({ available, sections, onInsert, onBack, onRemove, preview }: {
  available: SectionDesign[]; sections: StorefrontSection[];
  onInsert: (design: SectionDesign, position: number) => void;
  onRemove: (id: string) => void; onBack: () => void; preview: (design: SectionDesign) => ReactNode;
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [chosen, setChosen] = useState('');
  const [position, setPosition] = useState('');
  const categories = ['All', ...new Set(available.map(item => item.category))];
  const items = available.filter(item => (category === 'All' || item.category === category)
    && (item.name + ' ' + item.description).toLowerCase().includes(query.trim().toLowerCase()));
  const active = items.find(item => item.id === chosen) ?? items[0];
  const footer = sections.findIndex(section => section.type === 'footer');
  const defaultIndex = active?.type === 'announcement' ? 0
    : active?.type === 'menu' ? sections.findIndex(section => section.type !== 'announcement' && section.type !== 'header')
    : active?.type === 'header' ? sections.findIndex(section => section.type !== 'announcement')
    : active?.type === 'footer' ? sections.length : footer;
  const index = position ? Number(position) : defaultIndex < 0 ? sections.length : defaultIndex;
  return <div className="space-y-3 text-xs">
    <button className="flex items-center gap-2 py-2" type="button" onClick={onBack}><ArrowLeft size={15}/>Back to sections</button>
    <input type="search" aria-label="Search elements" placeholder="Search elements" value={query}
      onChange={event => setQuery(event.target.value)} className="w-full rounded-lg border border-gray-200 bg-white p-3"/>
    <div className="flex gap-1 overflow-x-auto pb-2" role="group" aria-label="Element categories">
      {categories.map(name => <button key={name} type="button" className="min-h-10 shrink-0 rounded-lg bg-white px-3 aria-pressed:bg-gray-900 aria-pressed:text-white"
        aria-pressed={category === name} onClick={() => setCategory(name)}>{name}</button>)}
    </div>
    {active ? <>
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div inert className="ssc-library-preview" key={active.id}>{preview(active)}</div>
        <div className="space-y-2 border-t border-gray-100 p-3">
          <h3 className="font-semibold">{active.name}</h3>
          <p className="leading-5 text-gray-600">{active.description}</p>
          <label className="block">Insert at
            <select className="mt-1 w-full rounded-lg border border-gray-200 p-2" value={position} onChange={event => setPosition(event.target.value)}>
              <option value="">Suggested position</option>
              {sections.map((section, i) => <option key={section.id} value={i}>Before {i + 1}. {sectionName(section.type)}</option>)}
              <option value={sections.length}>End of page</option>
            </select>
          </label>
          <button type="button" disabled={sections.length >= 30} onClick={() => onInsert(active, index)}
            className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg bg-brand-500 font-semibold disabled:opacity-50">
            <Plus size={16}/>{sections.length >= 30 ? 'Page limit reached' : 'Add to page'}
          </button>
          {active.saved && <button type="button" className="min-h-10 text-red-700" onClick={() => {
            if (active.saved && window.confirm('Remove this saved design? Copies already on pages will stay in place.')) {
              onRemove(active.saved.id);
              setCategory('All');
            }
          }}>Remove from saved designs</button>}
        </div>
      </div>
      <p className="text-gray-600">Select to preview or drag a design onto the canvas.</p>
      <div className="space-y-1">
        {items.map(item => <button type="button" key={item.id} aria-pressed={item.id === active.id}
          draggable onDragStart={event => {
            event.dataTransfer.effectAllowed = 'copy';
            event.dataTransfer.setData(designDragType, item.id);
          }}
          onClick={event => {
            setChosen(item.id);
            event.currentTarget.closest('aside')?.querySelector('.ssc-library-preview')?.scrollIntoView({ block: 'nearest' });
          }}
          className="flex min-h-12 w-full items-center gap-2 rounded-lg border border-gray-200 bg-white px-2 text-left aria-pressed:border-brand-500 aria-pressed:bg-brand-50">
          <GripVertical size={15} className="shrink-0 text-gray-400"/><span className="flex-1 font-medium">{item.name}</span>
          <span className="text-[10px] text-gray-500">{item.category}</span>
        </button>)}
      </div>
    </> : <p className="rounded-lg border border-gray-200 bg-white p-4">No matching elements. Try another category or search term.</p>}
  </div>;
}

function sectionName(type: StorefrontSectionType) {
  return storefrontSectionCatalog.find(item => item.type === type)?.name ?? type;
}

export function DesignSwitcher({ section, onChange }: { section: StorefrontSection; onChange: (design: SectionDesign) => void }) {
  const options = sectionDesigns.filter(item => item.type === section.type);
  if (options.length < 2) return null;
  const current = options.find(item => Object.entries(item.styles).every(([key, value]) =>
    (section.settings[key] ?? options[0]!.styles[key]) === value));
  return <label className="block text-xs font-medium">Section design
    <select className="mt-1 w-full rounded-lg border border-gray-200 bg-white p-2" value={current?.id ?? ''}
      onChange={event => {
        const design = options.find(item => item.id === event.target.value);
        if (design) onChange(design);
      }}>
      <option value="" disabled>Custom</option>
      {options.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
    </select>
  </label>;
}
