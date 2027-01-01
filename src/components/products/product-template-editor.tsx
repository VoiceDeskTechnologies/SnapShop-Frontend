'use client';

import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical, Images, Trash2 } from 'lucide-react';
import { moveProductBlock, productBlockDragType, isProductBlockId, productExtraBlocks, productInformationBlocks, productTemplateBlocks, type ProductInspectorTarget, type ProductBlockId, type ProductTemplateBlock } from '@/lib/product-template';

const labels: Record<ProductBlockId, string> = { ...productInformationBlocks, ...productExtraBlocks };
const dragType = productBlockDragType;

export function ProductTemplateEditor({ value, reviewsAvailable, selected, onSelect, onChange }: {
  value?: ProductTemplateBlock[];
  reviewsAvailable: boolean;
  selected?: ProductInspectorTarget;
  onSelect: (target: ProductInspectorTarget) => void;
  onChange: (blocks: ProductTemplateBlock[]) => void;
}) {
  const blocks = productTemplateBlocks(value);
  const available = blocks.filter(block => reviewsAvailable || (block.id !== 'rating' && block.id !== 'reviews'));
  const visible = available.filter(block => !block.removed);

  function move(from: string, to: ProductBlockId, group: ProductTemplateBlock[]) {
    if (from === to || !group.some(block => block.id === from)) return;
    if (isProductBlockId(from)) onChange(moveProductBlock(blocks, from, to));
  }

  function addBlock(section: boolean) {
    const choices = available.filter(block => block.removed && Object.hasOwn(productExtraBlocks, block.id) === section);
    return choices.length > 0 && <label className="block text-xs font-medium">
      <select aria-label={section ? 'Add product section' : 'Add product block'} className="mt-2 w-full rounded-md border border-[#e7e3e0] bg-white px-2 py-2" value="" onChange={event => {
        const id = event.target.value;
        if (!isProductBlockId(id)) return;
        onChange(blocks.map(block => block.id === id ? { id, enabled: true } : block));
        onSelect(id);
      }}>
        <option value="">{section ? '+ Add product section' : '+ Add block'}</option>
        {choices.map(block => <option key={block.id} value={block.id}>{labels[block.id]}</option>)}
      </select>
    </label>;
  }

  function renderGroup(group: ProductTemplateBlock[]) {
    return <ol className="space-y-1.5">
      {group.map((block, index) => (
        <li key={block.id} draggable={block.id !== 'browse'} data-product-block={block.id}
          onDragStart={event => { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData(dragType, block.id); }}
          onDragOver={event => { if (event.dataTransfer.types.includes(dragType)) event.preventDefault(); }}
          onDrop={event => { event.preventDefault(); move(event.dataTransfer.getData(dragType), block.id, group); }}
          className="flex min-h-10 items-center gap-1 rounded-lg border border-[#e7e3e0] bg-white px-2 text-xs">
          {block.id !== 'browse' && <GripVertical size={15} className="shrink-0 cursor-grab text-stone-400" aria-hidden="true" />}
          <button type="button" aria-current={selected === block.id || undefined} onClick={() => onSelect(block.id)} className={`min-h-8 min-w-0 flex-1 rounded px-1 text-left font-medium hover:bg-[#fff1ec] aria-current:bg-[#ffe4da] ${block.enabled ? '' : 'opacity-60'}`}>{labels[block.id]}</button>
          <button type="button" className="grid size-7 shrink-0 place-items-center rounded text-stone-600 hover:bg-stone-100"
            aria-label={`${block.enabled ? 'Hide' : 'Show'} ${labels[block.id]}`}
            onClick={() => onChange(blocks.map(item => item.id === block.id ? { ...item, enabled: !item.enabled } : item))}>
            {block.enabled ? <Eye size={14} /> : <EyeOff size={14} />}
          </button>
          {block.id !== 'browse' && <><button type="button" className="grid size-7 shrink-0 place-items-center rounded text-stone-600 hover:bg-stone-100 disabled:opacity-30"
            aria-label={`Move ${labels[block.id]} up`} disabled={index === 0}
            onClick={() => { const previous = group[index - 1]; if (previous) move(block.id, previous.id, group); }}><ArrowUp size={14} /></button>
          <button type="button" className="grid size-7 shrink-0 place-items-center rounded text-stone-600 hover:bg-stone-100 disabled:opacity-30"
            aria-label={`Move ${labels[block.id]} down`} disabled={index === group.length - 1}
            onClick={() => { const following = group[index + 1]; if (following) move(block.id, following.id, group); }}><ArrowDown size={14} /></button></>}
          <button type="button" className="grid size-7 shrink-0 place-items-center rounded text-stone-600 hover:bg-rose-50" aria-label={'Remove ' + labels[block.id]}
            onClick={() => onChange(blocks.map(item => item.id === block.id ? { ...item, removed: true } : item))}><Trash2 size={14}/></button>
        </li>
      ))}
    </ol>;
  }

  return <div className="space-y-3" role="region" aria-label="Product template">
    <details open className="rounded-lg border border-[#e7e3e0] p-2">
      <summary className="mb-2 cursor-pointer text-xs font-semibold">Product information</summary>
      <div className="grid gap-1.5">
        <button type="button" aria-current={selected === 'layout' || undefined} className="rounded-lg border border-[#e7e3e0] bg-white px-3 py-2 text-left text-xs font-medium hover:bg-[#fff1ec] aria-current:bg-[#ffe4da]" onClick={() => onSelect('layout')}>Product layout</button>
        {renderGroup(visible.filter(block => block.id === 'browse'))}
        <button type="button" aria-current={selected === 'gallery' || undefined} className="flex items-center gap-2 rounded-lg border border-[#e7e3e0] bg-white px-3 py-2 text-left text-xs font-medium hover:bg-[#fff1ec] aria-current:bg-[#ffe4da]" onClick={() => onSelect('gallery')}>
          <Images size={15} aria-hidden="true" /> Product gallery
        </button>
      </div>
      <div className="mt-2">{renderGroup(visible.filter(block => block.id !== 'browse' && Object.hasOwn(productInformationBlocks, block.id)))}</div>
      {addBlock(false)}
    </details>
    <section>
      <h4 className="mb-1.5 text-xs font-semibold">Product sections</h4>
      {renderGroup(visible.filter(block => Object.hasOwn(productExtraBlocks, block.id)))}
      {addBlock(true)}
    </section>
  </div>;
}
