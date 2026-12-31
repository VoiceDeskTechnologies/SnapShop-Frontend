'use client';

import { Button } from '@/components/ui/ui';

export function CatalogSaveBar({ label, saveLabel, pending, onDiscard }: {
  label: string;
  saveLabel: string;
  pending: boolean;
  onDiscard: () => void;
}) {
  return (
    <div className="sticky top-0 z-20 mb-5 flex min-h-12 items-center gap-2 rounded-lg bg-[#2b232d] px-3 py-1.5 text-white shadow-sm">
      <p className="min-w-0 flex-1 text-sm font-semibold">{label}</p>
      <Button type="button" variant="dark" onClick={onDiscard} disabled={pending} className="bg-white/10 px-2.5 text-white hover:bg-white/20">Discard</Button>
      <Button type="submit" disabled={pending} className="px-3">{pending ? 'Saving...' : saveLabel}</Button>
    </div>
  );
}
