'use client';

import '@puckeditor/core/no-external.css';
import { Puck, type Config, type Data } from '@puckeditor/core';
import type { StorefrontSection, StorefrontSectionType } from '@/lib/storefront-sections';
import { storefrontSectionCatalog } from '@/lib/storefront-sections';

type SectionProps = { sectionType: StorefrontSectionType; visibility: string[]; heading: string; text: string; background: string };
const sectionOptions = storefrontSectionCatalog.filter((section) => section.type !== 'product-ratings').map((section) => ({ label: section.name, value: section.type }));
const config: Config<{ StorefrontSection: SectionProps }> = {
  components: {
    StorefrontSection: {
      label: 'Storefront section',
      fields: {
        sectionType: { type: 'select', label: 'Section type', options: sectionOptions },
        visibility: { type: 'checkbox', label: 'Visibility', options: [{ label: 'Show section', value: 'show' }] },
        heading: { type: 'text', label: 'Heading' },
        text: { type: 'textarea', label: 'Supporting text' },
        background: { type: 'text', label: 'Background color' },
      },
      defaultProps: { sectionType: 'rich-text', visibility: ['show'], heading: 'New section', text: '', background: '#ffffff' },
      render: ({ sectionType, visibility, heading, text, background }) => { const enabled = visibility.includes('show'); return <article style={{ backgroundColor: background }} className={`min-h-28 rounded-xl border border-dashed border-gray-300 p-5 ${enabled ? '' : 'opacity-50'}`}><p className="text-[10px] font-semibold uppercase tracking-widest text-gray-500">{sectionType.replaceAll('-', ' ')} | {enabled ? 'visible' : 'hidden'}</p><h2 className="mt-2 text-xl font-semibold">{heading || 'Untitled section'}</h2>{text && <p className="mt-1 text-sm text-gray-600">{text}</p>}</article>; },
    },
  },
};

function sectionToPuck(section: StorefrontSection) {
  return { type: 'StorefrontSection', props: { id: section.id, sectionType: section.type, visibility: section.enabled ? ['show'] : [], heading: String(section.settings.heading ?? ''), text: String(section.settings.text ?? ''), background: String(section.settings.background ?? '#ffffff') } };
}

function puckToSections(data: Data, source: StorefrontSection[]): StorefrontSection[] {
  const byId = new Map(source.map((section) => [section.id, section]));
  return data.content.flatMap((item) => {
    if (item.type !== 'StorefrontSection') return [];
    const props = item.props as SectionProps & { id?: string };
    const existingId = source.some((section) => section.id === props.id) ? props.id : undefined;
    const type = props.sectionType;
    const template = storefrontSectionCatalog.find((section) => section.type === type);
    if (!template) return [];
    const existing = existingId ? byId.get(existingId) : undefined;
    const id = existing?.id ?? `puck-${(props.id ?? crypto.randomUUID()).replace(/[^a-zA-Z0-9_-]/g, '').slice(0, 70)}`;
    const settings = { ...(existing?.type === type ? existing.settings : template.settings) };
    if ('heading' in settings || props.heading) settings.heading = props.heading;
    if ('text' in settings || props.text) settings.text = props.text;
    if ('background' in settings || props.background) settings.background = props.background;
    return [{ id, type, enabled: props.visibility.includes('show'), settings, ...(existing?.blocks ? { blocks: existing.blocks } : {}) }];
  });
}

export function PuckSectionComposer({ sections, onApply, onClose }: { sections: StorefrontSection[]; onApply: (sections: StorefrontSection[]) => void; onClose: () => void }) {
  const data: Data = { root: {}, content: sections.map(sectionToPuck), zones: {} };
  return <div className="fixed inset-0 z-[100] bg-white"><Puck config={config} data={data} headerTitle="Arrange storefront sections" headerPath="Visual editor" dictionary={{ 'header-publish': 'Apply layout' }} onPublish={(next) => { onApply(puckToSections(next, sections)); onClose(); }} /><button type="button" onClick={onClose} className="absolute right-4 top-3 z-[120] rounded-md border border-gray-200 bg-white px-3 py-1.5 text-xs font-semibold shadow-sm">Close</button></div>;
}
