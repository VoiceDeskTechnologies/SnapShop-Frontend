'use client';

import { useEffect } from 'react';
import { reportClientError } from '@/lib/observability-client';

export default function GlobalError({error,reset}:{error:Error&{digest?:string};reset:()=>void}) {
  useEffect(()=>{reportClientError(error);},[error]);
  return <html lang="en"><body className="bg-[#fff9f6] p-6 font-sans text-[#29242a]"><main className="mx-auto mt-16 max-w-lg rounded-2xl border border-[#eee4df] bg-white p-7 shadow-sm"><p className="text-xs font-bold uppercase tracking-[.16em] text-[#bb6548]">KwikPages</p><h1 className="mt-3 text-2xl font-bold">Something went wrong</h1><p className="mt-2 text-sm leading-6 text-gray-600">The issue was recorded for the KwikPages team. Try loading this page again.</p><button onClick={reset} className="mt-5 rounded-lg bg-[#FFA07A] px-4 py-2.5 text-sm font-semibold text-[#392a24]">Try again</button>{error.digest&&<p className="mt-4 text-xs text-gray-400">Reference: {error.digest}</p>}</main></body></html>;
}
