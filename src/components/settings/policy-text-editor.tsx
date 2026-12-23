'use client';

import { useState } from 'react';

export function PolicyTextEditor({ initialText, template, rows = 7 }: { initialText: string; template?: string; rows?: number }) {
  const [text, setText] = useState(initialText);
  return <>
    {template && <button type="button" onClick={() => setText(template)} className="mb-2 rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium hover:bg-gray-50">Try template</button>}
    <textarea name="body" value={text} onChange={(event) => setText(event.target.value)} maxLength={20000} rows={rows} className="mt-1 block w-full rounded-lg border border-gray-300 p-2" />
  </>;
}
