import { EyeOff, GripVertical, Trash2 } from 'lucide-react';
import { productBlockDragType, productInspectorLabels, type ProductBlockId } from '@/lib/product-template';

export function ProductBlockToolbar({ id }: { id: ProductBlockId }) {
  const name = productInspectorLabels[id];
  return <div className="ssc-product-block-toolbar" aria-label={name + ' controls'}>
    {id !== 'browse' && <span draggable aria-label={'Drag ' + name}
      onDragStart={event => {
        event.stopPropagation();
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData(productBlockDragType, id);
      }}><GripVertical size={13}/></span>}
    <span className="px-1">{name}</span>
    <button type="button" data-product-action="hide" aria-label={'Hide ' + name}><EyeOff size={13}/></button>
    <button type="button" data-product-action="remove" aria-label={'Remove ' + name}><Trash2 size={13}/></button>
  </div>;
}
