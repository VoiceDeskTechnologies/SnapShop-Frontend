import { NextResponse } from 'next/server';
import { api } from '@/lib/api';
import { getContext } from '@/lib/session';

export async function POST(request:Request,{params}:{params:Promise<{orderId:string}>}) {
  const [{store},{orderId},body]=await Promise.all([getContext(),params,request.json()]);
  const result=await api(`/stores/${encodeURIComponent(store.id)}/orders/${encodeURIComponent(orderId)}/refunds`,{method:'POST',body});
  return NextResponse.json(result.ok?result.data:{error:result.error},{status:result.ok?200:result.status});
}
