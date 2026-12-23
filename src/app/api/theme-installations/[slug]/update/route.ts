import { NextResponse } from 'next/server';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export async function POST(_request:Request,{params}:{params:Promise<{slug:string}>}) {
  const [{store},{slug}]=await Promise.all([getContext(),params]);
  const result=await api(`/stores/${encodeURIComponent(store.id)}/theme-installations/${encodeURIComponent(slug)}/update`,{method:'POST',body:{}});
  return NextResponse.json(result.ok?result.data:{error:result.error},{status:result.ok?200:result.status});
}
