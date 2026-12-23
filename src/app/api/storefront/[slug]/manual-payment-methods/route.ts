import { NextResponse } from 'next/server';

const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
export async function GET(_request: Request, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const response = await fetch(`${apiUrl}/public/stores/${encodeURIComponent(slug)}/manual-payment-methods`, { cache: 'no-store' });
  return NextResponse.json(await response.json().catch(() => ({})), { status: response.status });
}
