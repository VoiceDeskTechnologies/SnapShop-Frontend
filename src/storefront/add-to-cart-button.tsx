'use client';

import { useShoppingBag } from '@/components/theme-demo/shopping-bag';

export function AddToCartButton({ productId, disabled = false, children = 'Add to bag' }: { productId: string; disabled?: boolean; children?: string }) {
  const bag = useShoppingBag();
  if (!bag) return null;
  return <button type="button" disabled={disabled} onClick={() => bag.update(productId, 1)} className="rounded-md bg-[#242522] px-5 py-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">{children}</button>;
}
