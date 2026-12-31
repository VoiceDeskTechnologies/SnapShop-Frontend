import { api } from '@/lib/api';

export async function GET(){
 const result=await api<{csv:string}>('/platform/merchants/export');
 if(!result.ok)return new Response('Unable to export merchants.',{status:result.status});
 return new Response(result.data.csv,{headers:{'content-type':'text/csv; charset=utf-8','content-disposition':'attachment; filename="kwikpages-merchants.csv"','cache-control':'no-store'}});
}
