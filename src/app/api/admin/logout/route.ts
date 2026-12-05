import { NextResponse } from 'next/server';
import { LOCAL_ADMIN_COOKIE } from '@/lib/auth';
import { createSupabaseServerClient, isSupabaseServerConfigured } from '@/lib/supabase/server';

export async function POST() {
  if (isSupabaseServerConfigured()) {
    const supabase = createSupabaseServerClient();
    await supabase.auth.signOut();
  }
  const res = NextResponse.json({ success: true });
  res.cookies.set(LOCAL_ADMIN_COOKIE, '', { path: '/', maxAge: 0 });
  return res;
}
