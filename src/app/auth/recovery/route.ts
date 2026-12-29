import { createSupabaseServer } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get('code');
  let location = '/forgot-password?expired=1';
  if (code) {
    try {
      const supabase = await createSupabaseServer();
      const { error } = await supabase.auth.exchangeCodeForSession(code);
      if (!error) location = '/auth/reset-password';
    } catch {
      // Restart recovery if the provider could not exchange the code.
    }
  }
  return new NextResponse(null, { status: 303, headers: { Location: location, 'Cache-Control': 'no-store' } });
}
