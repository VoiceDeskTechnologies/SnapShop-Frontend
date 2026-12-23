'use client';

import { useState } from 'react';

const sizes = [
  { name: 'Desktop', width: '100%' },
  { name: 'Tablet', width: '768px' },
  { name: 'Mobile', width: '375px' },
] as const;

export function DemoViewer({ name, path }: { name: string; path: string }) {
  const [size, setSize] = useState<(typeof sizes)[number]['name']>('Desktop');
  const width = sizes.find((item) => item.name === size)?.width ?? '100%';
  return <section className="mt-8">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <h2 className="text-lg font-semibold">Interactive demo</h2>
      <div className="flex flex-wrap items-center gap-2">
        <div role="group" aria-label="Preview screen size" className="flex rounded-lg border border-gray-200 bg-white p-1">
          {sizes.map((item) => <button key={item.name} type="button" aria-pressed={size === item.name} onClick={() => setSize(item.name)}
            className={`rounded-md px-3 py-1.5 text-sm ${size === item.name ? 'bg-brand-100 font-medium text-brand-700' : 'text-gray-600 hover:bg-gray-100'}`}>
            {item.name}
          </button>)}
        </div>
        <a href={path} target="_blank" rel="noopener noreferrer" className="text-sm text-brand-700 underline">Open full demo</a>
      </div>
    </div>
    <p className="mt-2 text-sm text-gray-500">Sample data only. Cart activity stays in the demo; checkout cannot place an order.</p>
    <div className="mt-4 flex justify-center overflow-hidden rounded-xl border border-gray-200 bg-gray-100 p-2 md:p-4">
      {/* Only bundled first-party demos; same-origin frames are not a boundary for untrusted code. */}
      <iframe title={`${name} interactive demo`} src={path} sandbox="allow-scripts allow-forms allow-same-origin" referrerPolicy="no-referrer"
        className="h-[720px] max-w-full border border-gray-200 bg-white" style={{ width }} />
    </div>
  </section>;
}
