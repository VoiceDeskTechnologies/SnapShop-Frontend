import { NextResponse } from 'next/server';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export async function POST(request:Request,{params}:{params:Promise<{slug:string}>}) {
  const [{store},{slug},body]=await Promise.all([getContext(),params,request.json()]);
  const result=await api(`/stores/${encodeURIComponent(store.id)}/themes/${encodeURIComponent(slug)}/review`,{method:'POST',body});
  return NextResponse.json(result.ok?result.data:{error:result.error},{status:result.ok?200:result.status});
}
