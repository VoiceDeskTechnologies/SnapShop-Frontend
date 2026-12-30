'use client';

import { useEffect, useRef, useState } from 'react';
import { RichTextField } from '@/components/storefront/rich-text-field';

export function PolicyTextEditor({ initialText, template }: { initialText: string; template?: string }) {
  const [text, setText] = useState(initialText);
  const field = useRef<HTMLInputElement>(null);
  useEffect(() => { field.current?.dispatchEvent(new Event('input', { bubbles: true })); }, [text]);
  return <div>
    <input ref={field} name="body" type="hidden" value={text}/>
    {template && <button type="button" onClick={() => setText(template)} className="mb-2 rounded-lg border border-stone-300 px-3 py-2 text-sm font-medium hover:bg-stone-50">Use template</button>}
    <RichTextField label="Policy content" value={text} inline={false} change={setText}/>
    {text.length > 20000 && <p role="alert" className="mt-2 text-sm text-red-700">Shorten this policy to 20,000 characters before saving.</p>}
  </div>;
}
