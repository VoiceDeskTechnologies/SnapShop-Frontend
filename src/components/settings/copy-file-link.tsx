'use client';

import { useState } from 'react';
import { Copy } from 'lucide-react';

export function CopyFileLink({ url }: { url: string }) {
  const [status, setStatus] = useState('');
  return <span className="text-xs">
    <button type="button" onClick={async () => {
      try {
        await navigator.clipboard.writeText(new URL(url, window.location.origin).href);
        setStatus('Copied');
      } catch {
        setStatus('Could not copy');
      }
    }} className="inline-flex min-h-9 items-center gap-1 rounded-lg px-2 font-semibold text-brand-700 hover:bg-brand-50">
      <Copy size={14} aria-hidden="true"/>Copy link
    </button>
    {status && <span role="status">{status}</span>}
  </span>;
}
