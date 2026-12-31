'use client';

import { ArrowDown, ArrowUp, Eye, EyeOff, GripVertical, Images } from 'lucide-react';
import { productExtraBlocks, productInformationBlocks, productTemplateBlocks, type ProductBlockId, type ProductTemplateBlock } from '@/lib/product-template';

const labels: Record<ProductBlockId, string> = { ...productInformationBlocks, ...productExtraBlocks };
const dragType = 'application/x-kwikpages-product-block';

export function ProductTemplateEditor({ value, reviewsAvailable, onChange }: {
  value?: ProductTemplateBlock[];
  reviewsAvailable: boolean;
  onChange: (blocks: ProductTemplateBlock[]) => void;
}) {
  const blocks = productTemplateBlocks(value);
  const visible = blocks.filter(block => reviewsAvailable || (block.id !== 'rating' && block.id !== 'reviews'));

  function move(from: string, to: ProductBlockId, group: ProductTemplateBlock[]) {
    if (from === to || !group.some(block => block.id === from)) return;
    const next = [...blocks];
    const fromIndex = next.findIndex(block => block.id === from);
    const toIndex = next.findIndex(block => block.id === to);
    const [block] = next.splice(fromIndex, 1);
    if (!block) return;
    next.splice(toIndex, 0, block);
    onChange(next);
  }

  function renderGroup(group: ProductTemplateBlock[]) {
    return <ol className="space-y-1.5">
      {group.map((block, index) => (
        <li key={block.id} draggable data-product-block={block.id}
          onDragStart={event => { event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData(dragType, block.id); }}
          onDragOver={event => { if (event.dataTransfer.types.includes(dragType)) event.preventDefault(); }}
          onDrop={event => { event.preventDefault(); move(event.dataTransfer.getData(dragType), block.id, group); }}
          className="flex min-h-10 items-center gap-1 rounded-lg border border-[#e7e3e0] bg-white px-2 text-xs">
          <GripVertical size={15} className="shrink-0 cursor-grab text-stone-400" aria-hidden="true" />
          <span className={`min-w-0 flex-1 font-medium ${block.enabled ? '' : 'opacity-50'}`}>{labels[block.id]}</span>
          <button type="button" className="grid size-7 shrink-0 place-items-center rounded text-stone-600 hover:bg-stone-100"
            aria-label={`${block.enabled ? 'Hide' : 'Show'} ${labels[block.id]}`}
            onClick={() => onChange(blocks.map(item => item.id === block.id ? { ...item, enabled: !item.enabled } : item))}>
            {block.enabled ? <Eye size={14} /> : <EyeOff size={14} />}
          </button>
          <button type="button" className="grid size-7 shrink-0 place-items-center rounded text-stone-600 hover:bg-stone-100 disabled:opacity-30"
            aria-label={`Move ${labels[block.id]} up`} disabled={index === 0}
            onClick={() => { const previous = group[index - 1]; if (previous) move(block.id, previous.id, group); }}><ArrowUp size={14} /></button>
          <button type="button" className="grid size-7 shrink-0 place-items-center rounded text-stone-600 hover:bg-stone-100 disabled:opacity-30"
            aria-label={`Move ${labels[block.id]} down`} disabled={index === group.length - 1}
            onClick={() => { const following = group[index + 1]; if (following) move(block.id, following.id, group); }}><ArrowDown size={14} /></button>
        </li>
      ))}
    </ol>;
  }

  return <div className="space-y-3" role="region" aria-label="Product template">
    <section>
      <h4 className="mb-1.5 text-xs font-semibold">Product media</h4>
      <p className="flex items-center gap-2 rounded-lg border border-[#e7e3e0] bg-white px-3 py-2 text-xs">
        <Images size={15} aria-hidden="true" /> Gallery <span className="ml-auto text-stone-600">Layout in Page design</span>
      </p>
    </section>
    <section>
      <h4 className="mb-1.5 text-xs font-semibold">Product information</h4>
      {renderGroup(visible.filter(block => Object.hasOwn(productInformationBlocks, block.id)))}
    </section>
    <section>
      <h4 className="mb-1.5 text-xs font-semibold">Product sections</h4>
      {renderGroup(visible.filter(block => Object.hasOwn(productExtraBlocks, block.id)))}
    </section>
  </div>;
}
