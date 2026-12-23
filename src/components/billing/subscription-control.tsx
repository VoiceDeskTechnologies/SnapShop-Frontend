'use client';

import { useState } from 'react';
import { LoaderCircle } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function SubscriptionControl({ cancelAtPeriodEnd, currentPeriodEnd }:{ cancelAtPeriodEnd:boolean;currentPeriodEnd:string|null }) {
  const router=useRouter();const [busy,setBusy]=useState(false);const [error,setError]=useState('');
  async function update(cancelAtPeriodEnd:boolean){
    setBusy(true);setError('');
    try{const response=await fetch('/api/billing/stripe/subscription',{method:'PATCH',headers:{'content-type':'application/json'},body:JSON.stringify({cancelAtPeriodEnd})});if(!response.ok)throw new Error('Subscription settings could not be updated.');router.refresh();}
    catch(reason){setError(reason instanceof Error?reason.message:'Subscription settings could not be updated.');}
    finally{setBusy(false);}
  }
  return <div className="mt-4">{cancelAtPeriodEnd?<div className="space-y-2"><p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-900">Cancellation scheduled{currentPeriodEnd?` for ${new Date(currentPeriodEnd).toLocaleDateString()}`:''}. Your plan remains active until then.</p><button type="button" disabled={busy} onClick={()=>void update(false)} className="rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 disabled:opacity-60">{busy?'Updating…':'Keep my subscription'}</button></div>:<button type="button" disabled={busy} onClick={()=>void update(true)} className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-3 py-2 text-xs font-semibold text-gray-700 disabled:opacity-60">{busy&&<LoaderCircle className="size-3.5 animate-spin"/>}Cancel at period end</button>}{error&&<p role="alert" className="mt-2 text-xs text-rose-700">{error}</p>}</div>;
}
