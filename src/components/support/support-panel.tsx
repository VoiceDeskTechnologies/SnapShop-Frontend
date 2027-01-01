import type { ReactNode } from 'react';
import { ChevronDown } from 'lucide-react';

export function SupportPanel({ title, children, open = true }: { title: string; children: ReactNode; open?: boolean }) {
  return <details open={open} className="group rounded-xl border border-stone-200 bg-white">
    <summary className="flex min-h-10 cursor-pointer list-none items-center justify-between gap-2 px-3 py-2 text-xs font-semibold text-stone-800 [&::-webkit-details-marker]:hidden">
      {title}<ChevronDown size={14} aria-hidden="true" className="shrink-0 -rotate-90 text-stone-500 transition-transform group-open:rotate-0"/>
    </summary>
    <div className="px-3 pb-3">{children}</div>
  </details>;
}
