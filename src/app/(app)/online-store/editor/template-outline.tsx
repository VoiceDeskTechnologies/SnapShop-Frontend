'use client';

import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical, Trash2 } from 'lucide-react';
import { themeNodeDragType as dragType, moveThemeNode, removeThemeNode, updateThemeNode, type ThemeNode, type ThemeNodeSchema, type ThemeSelection, type ThemeTemplate, type ThemeTemplateSchema } from '@/lib/theme-template';

const icon = 'grid size-7 shrink-0 place-items-center rounded text-stone-600 hover:bg-stone-100 disabled:opacity-30';
type OutlineRow = { node: ThemeNode; definition: ThemeNodeSchema; selection: ThemeSelection };

export function TemplateOutline({ tree, schema, capabilities, selected, onSelect, onChange }: {
  tree: ThemeTemplate; schema: ThemeTemplateSchema; capabilities: string[]; selected?: ThemeSelection;
  onSelect: (selection: ThemeSelection) => void; onChange: (tree: ThemeTemplate) => void;
}) {
  const allowed = (definition: ThemeNodeSchema) => !definition.requires || capabilities.includes(definition.requires);

  function addPicker(definitions: ThemeNodeSchema[], parent?: string) {
    const current = parent ? tree.sections[parent]?.blocks ?? {} : tree.sections;
    const choices = definitions.filter(definition => allowed(definition) &&
      Object.values(current).filter(node => node.type === definition.type).length < (definition.limit ?? Infinity));
    if (!choices.length) return null;
    const label = parent ? schema.addBlockLabel ?? 'Add block' : schema.addSectionLabel ?? 'Add section';
    return <select aria-label={label} className="mt-2 w-full rounded-md border border-[#e7e3e0] bg-white px-2 py-2 text-xs" value="" onChange={event => {
      const definition = choices.find(item => item.type === event.target.value);
      if (!definition) return;
      const id = definition.limit === 1 && !Object.hasOwn(current, definition.type) ? definition.type : crypto.randomUUID();
      const node = { type: definition.type, settings: {} };
      if (parent) {
        const section = tree.sections[parent];
        if (!section) return;
        onChange({ ...tree, sections: { ...tree.sections, [parent]: { ...section, blocks: { ...section.blocks, [id]: node }, block_order: [...section.block_order, id] } } });
        onSelect({ sectionId: parent, blockId: id });
      } else {
        onChange({ sections: { ...tree.sections, [id]: { ...node, blocks: {}, block_order: [] } }, order: [...tree.order, id] });
        onSelect({ sectionId: id });
      }
    }}>
      <option value="">+ {parent ? 'Add block' : label}</option>
      {choices.map(definition => <option key={definition.type} value={definition.type}>{definition.name}</option>)}
    </select>;
  }

  function row({ selection, definition, node }: OutlineRow, siblings: OutlineRow[]) {
    const id = selection.blockId ?? selection.sectionId;
    const index = siblings.findIndex(item => (item.selection.blockId ?? item.selection.sectionId) === id);
    const active = selected?.sectionId === selection.sectionId && selected.blockId === selection.blockId;
    function moveBy(offset: number) {
      const next = siblings[index + offset];
      if (next) onChange(moveThemeNode(tree, selection, next.selection));
    }
    const movable = !definition.fixedOrder && siblings.length > 1;
    return <li key={id} draggable={movable} data-product-block={definition.required ? undefined : id}
      onDragStart={event => {
        if (!movable) return;
        event.stopPropagation();
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData(dragType, id);
      }}
      onDragOver={event => { if (movable && event.dataTransfer.types.includes(dragType)) event.preventDefault(); }}
      onDrop={event => {
        if (!movable || !event.dataTransfer.types.includes(dragType)) return;
        event.preventDefault();
        const from = siblings.find(item => (item.selection.blockId ?? item.selection.sectionId) === event.dataTransfer.getData(dragType));
        if (from) onChange(moveThemeNode(tree, from.selection, selection));
      }}
      className="flex min-h-10 items-center gap-1 rounded-lg border border-[#e7e3e0] bg-white px-2 text-xs">
      {movable && <GripVertical size={15} className="shrink-0 cursor-grab text-stone-400" aria-hidden="true"/>}
      <button type="button" aria-current={active || undefined} onClick={() => onSelect(selection)}
        className="min-h-8 min-w-0 flex-1 rounded px-1 text-left font-medium hover:bg-[#fff1ec] aria-current:bg-[#ffe4da]">{definition.name}</button>
      {!definition.required && <>
        <button type="button" className={icon} aria-label={(node.disabled ? 'Show ' : 'Hide ') + definition.name}
          onClick={() => onChange(updateThemeNode(tree, selection, value => ({ ...value, disabled: !value.disabled })))}>{node.disabled ? <EyeOff size={14}/> : <Eye size={14}/>}</button>
        {movable && <>
          <button type="button" className={icon} aria-label={'Move ' + definition.name + ' up'} disabled={index === 0} onClick={() => moveBy(-1)}><ArrowUp size={14}/></button>
          <button type="button" className={icon} aria-label={'Move ' + definition.name + ' down'} disabled={index === siblings.length - 1} onClick={() => moveBy(1)}><ArrowDown size={14}/></button>
        </>}
        <button type="button" className={icon} aria-label={'Remove ' + definition.name} onClick={() => onChange(removeThemeNode(tree, selection))}><Trash2 size={14}/></button>
      </>}
    </li>;
  }

  const sections = tree.order.flatMap(sectionId => {
    const section = tree.sections[sectionId];
    const definition = schema.sections.find(item => item.type === section?.type);
    return section && definition && allowed(definition) ? [{ section, node: section, definition, selection: { sectionId } }] : [];
  });
  const movableSections = sections.filter(item => !item.definition.fixedOrder);
  return <div role="region" aria-label={schema.name} className="space-y-3">
    {sections.map(item => {
      const { section, selection, definition } = item;
      if (!definition.blocks) return <ol className="space-y-1.5" key={selection.sectionId}>{row(item, movableSections)}</ol>;
      const blocks = section.block_order.flatMap(blockId => {
        const node = section.blocks[blockId];
        const block = definition.blocks?.find(child => child.type === node?.type);
        return node && block && allowed(block) ? [{ node, definition: block, selection: { ...selection, blockId } }] : [];
      });
      return <details key={selection.sectionId} open className="rounded-lg border border-[#e7e3e0] p-2">
        <summary className="mb-2 cursor-pointer text-xs font-semibold">{definition.sectionLabel ?? definition.name}</summary>
        <ol className="space-y-1.5">{row(item, [])}{blocks.map(block => row(block, blocks.filter(child => !child.definition.fixedOrder)))}</ol>
        {addPicker(definition.blocks, selection.sectionId)}
      </details>;
    })}
    {addPicker(schema.sections)}
  </div>;
}
