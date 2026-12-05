import { NextResponse } from 'next/server';
import { isSupabaseAdminConfigured } from '@/lib/supabase/admin';

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: 'the-liquid-department',
    storageMode: isSupabaseAdminConfigured() ? 'supabase' : 'local-preview',
    timestamp: new Date().toISOString(),
  });
}
