'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { LoaderCircle, RefreshCw } from 'lucide-react';

export function ThemeUpdateButton({slug,version}:{slug:string;version:string}){
  const router=useRouter();const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  async function update(){setBusy(true);setError('');try{const response=await fetch(`/api/theme-installations/${encodeURIComponent(slug)}/update`,{method:'POST'});const result=await response.json().catch(()=>({}));if(!response.ok)throw new Error(result.error==='theme_update_needs_migration'?'This theme update needs a compatibility migration. Contact KwikPages support before updating.':'The theme update could not be applied.');router.refresh();}catch(reason){setError(reason instanceof Error?reason.message:'The theme update could not be applied.');}finally{setBusy(false);}}
  return <div><button type="button" disabled={busy} onClick={()=>void update()} className="inline-flex items-center gap-2 rounded-lg border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-800 disabled:opacity-60">{busy?<LoaderCircle className="size-3.5 animate-spin"/>:<RefreshCw className="size-3.5"/>}Update to {version}</button>{error&&<p role="alert" className="mt-2 max-w-64 text-xs leading-5 text-rose-700">{error}</p>}</div>;
}
