import { X } from 'lucide-react';
import type { ThemeSource } from '@/lib/theme-sources';
import type { ThemeNode, ThemeNodeSchema } from '@/lib/theme-template';
import { ContractSettingFields, type SettingResources } from './setting-fields';

export function TemplateInspector({ context, node, definition, resources, sources, onChange, onClose }: {
  context: string;
  node: ThemeNode;
  definition: ThemeNodeSchema;
  resources: SettingResources;
  sources: ThemeSource[];
  onChange: (node: ThemeNode) => void;
  onClose: () => void;
}) {
  return <div className="space-y-4">
    <div className="flex items-start justify-between gap-2">
      <div><p className="text-xs text-stone-500">{context}</p><h2 className="mt-1 text-base font-semibold">{definition.name}</h2></div>
      <button type="button" aria-label="Back to sections" className="rounded-md p-1 hover:bg-stone-100" onClick={onClose}><X size={17}/></button>
    </div>
    <ContractSettingFields definitions={definition.settings} resources={resources} sources={sources} values={node.settings}
      onReset={id => { const settings = { ...node.settings }; delete settings[id]; onChange({ ...node, settings }); }}
      onChange={(id, value) => {
        const settings = { ...node.settings };
        if (value === '') delete settings[id];
        else settings[id] = value;
        onChange({ ...node, settings });
      }}/>
    <button type="button" className="text-xs underline underline-offset-4" disabled={!Object.keys(node.settings).length}
      onClick={() => onChange({ ...node, settings: {} })}>Reset settings</button>
  </div>;
}
