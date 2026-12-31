import { api } from '@/lib/api';

export async function GET() {
  const result = await api<{csv:string}>('/platform/transactions/export');
  if (!result.ok) return new Response('Unable to export transaction records.', { status: result.status });
  return new Response(result.data.csv, { headers: { 'content-type':'text/csv; charset=utf-8', 'content-disposition':'attachment; filename="kwikpages-transactions.csv"', 'cache-control':'no-store' } });
}
