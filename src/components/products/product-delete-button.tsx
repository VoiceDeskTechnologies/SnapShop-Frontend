'use client';

import { Trash2 } from 'lucide-react';
import { deleteProduct } from '@/app/actions';
import { Button } from '@/components/ui/ui';

export function ProductDeleteButton({ productId, title }: { productId: string; title: string }) {
  const label = `Delete ${title}`;
  return (
    <form action={deleteProduct} onSubmit={event => {
      if (!window.confirm(`Delete "${title}"?`)) event.preventDefault();
    }}>
      <input type="hidden" name="productId" value={productId} />
      <Button type="submit" variant="danger" className="size-11 !rounded-xl !p-0" aria-label={label} title={label}>
        <Trash2 size={18} aria-hidden="true" />
      </Button>
    </form>
  );
}
