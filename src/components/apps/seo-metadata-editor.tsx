'use client';

import { useActionState, useState } from 'react';
import { saveSeoMetadata, type FormState } from '@/app/actions';
import { Button } from '@/components/ui/ui';
import type { SeoProduct } from '@/components/apps/app-workspace';

const input='mt-1 block w-full rounded-lg border border-[#e8e2df] bg-white px-3 py-2 text-xs text-[#302b31] outline-none focus:border-[#ffa07a]';

export function SeoMetadataEditor({products}:{products:SeoProduct[]}){
  const [selectedId,setSelectedId]=useState(products[0]?.id??'');const selected=products.find((item)=>item.id===selectedId)??products[0];
  const [title,setTitle]=useState(String(selected?.seo?.title??''));const [description,setDescription]=useState(String(selected?.seo?.description??''));const [noIndex,setNoIndex]=useState(selected?.seo?.noIndex===true);
  const [state,action,pending]=useActionState(saveSeoMetadata,{} as FormState);
  if(!selected)return null;
  function choose(id:string){const next=products.find((item)=>item.id===id);if(!next)return;setSelectedId(id);setTitle(String(next.seo?.title??''));setDescription(String(next.seo?.description??''));setNoIndex(next.seo?.noIndex===true);}
  return <form action={action} className="space-y-3"><input type="hidden" name="productId" value={selected.id}/><label className="block text-xs font-medium">Product<select value={selectedId} onChange={(event)=>choose(event.target.value)} className={input}>{products.map((product)=><option key={product.id} value={product.id}>{product.title} · /products/{product.handle}</option>)}</select></label><label className="block text-xs font-medium">Search title<input name="title" maxLength={70} value={title} onChange={(event)=>setTitle(event.target.value)} className={input}/><span className="mt-1 block text-right text-[10px] text-[#928a91]">{title.length}/70</span></label><label className="block text-xs font-medium">Meta description<textarea name="description" rows={3} maxLength={320} value={description} onChange={(event)=>setDescription(event.target.value)} className={input}/><span className="mt-1 block text-right text-[10px] text-[#928a91]">{description.length}/320</span></label><label className="flex items-start gap-2 text-xs"><input type="checkbox" name="noIndex" checked={noIndex} onChange={(event)=>setNoIndex(event.target.checked)} className="mt-0.5 accent-[#ed8965]"/>Ask search engines not to index this product</label>{state.error&&<p role="alert" className="text-xs text-red-700">{state.error}</p>}{state.success&&<p role="status" className="text-xs text-emerald-700">{state.success}</p>}<Button type="submit" disabled={pending}>{pending?'Saving…':'Save metadata'}</Button></form>;
}
