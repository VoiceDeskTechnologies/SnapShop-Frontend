import { NextResponse } from 'next/server';

export async function GET() {
  const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://127.0.0.1:4000';
  try {
    const response = await fetch(`${apiUrl}/public/tax-rates/global`, { next: { revalidate: 86400 } });
    return NextResponse.json(await response.json(), { status: response.status });
  } catch {
    return NextResponse.json({ error: 'tax_rate_data_unavailable' }, { status: 503 });
  }
}
