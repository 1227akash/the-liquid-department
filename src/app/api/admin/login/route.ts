import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { adminLoginSchema } from '@/lib/validations';
import { checkRateLimit, getClientIp } from '@/lib/rate-limit';
import {
  isEmailAllowlisted,
  isLocalAdminAuthEnabled,
  LOCAL_ADMIN_COOKIE,
  signLocalAdminToken,
} from '@/lib/auth';
import { createSupabaseServerClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { createAdminClient, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import { logAdminActivity } from '@/lib/data-store';

export async function POST(request: Request) {
  try {
    const ip = getClientIp(request);
    const rate = checkRateLimit(`admin-login:${ip}`, 10, 15 * 60 * 1000);
    if (!rate.allowed) {
      return NextResponse.json(
        { success: false, error: 'Too many login attempts. Please wait 15 minutes.' },
        { status: 429 }
      );
    }

    const body = (await request.json()) as Record<string, unknown>;
    const parsed = adminLoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid credentials' },
        { status: 400 }
      );
    }

    const { email, password } = parsed.data;
    if (!isEmailAllowlisted(email)) {
      return NextResponse.json(
        { success: false, error: 'Unauthorized administrator account.' },
        { status: 403 }
      );
    }

    if (isSupabaseServerConfigured()) {
      const supabase = createSupabaseServerClient();
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        return NextResponse.json(
          { success: false, error: 'Invalid email or password.' },
          { status: 401 }
        );
      }

      if (isSupabaseAdminConfigured()) {
        const admin = createAdminClient();
        const { data: profile } = await admin
          .from('admin_profiles')
          .select('*')
          .eq('id', data.user.id)
          .single();

        if (!profile || !profile.is_active) {
          await supabase.auth.signOut();
          return NextResponse.json(
            { success: false, error: 'Account does not have active administrator privileges.' },
            { status: 403 }
          );
        }

        await admin
          .from('admin_profiles')
          .update({ last_login: new Date().toISOString() })
          .eq('id', data.user.id);
      }

      await logAdminActivity({
        adminId: data.user.id,
        adminEmail: email,
        action: 'admin_login',
        entityType: 'auth',
        entityId: data.user.id,
        details: { method: 'password' },
        ipAddress: ip,
      });

      return NextResponse.json({ success: true, data: { email } });
    }

    // Local preview mode (strictly requires LOCAL_ADMIN_EMAIL & LOCAL_ADMIN_PASSWORD)
    if (!isLocalAdminAuthEnabled()) {
      return NextResponse.json(
        {
          success: false,
          error:
            'Authentication is not configured. Set Supabase keys or LOCAL_ADMIN_EMAIL and LOCAL_ADMIN_PASSWORD in .env.local.',
        },
        { status: 503 }
      );
    }

    const expectedEmail = process.env.LOCAL_ADMIN_EMAIL!.toLowerCase();
    const expectedPass = process.env.LOCAL_ADMIN_PASSWORD!;

    const emailMatch = email.toLowerCase() === expectedEmail;
    const passBuf = Buffer.from(password);
    const expBuf = Buffer.from(expectedPass);
    const passMatch =
      passBuf.length === expBuf.length && crypto.timingSafeEqual(passBuf, expBuf);

    if (!emailMatch || !passMatch) {
      return NextResponse.json(
        { success: false, error: 'Invalid administrator credentials.' },
        { status: 401 }
      );
    }

    const token = signLocalAdminToken(email);
    const response = NextResponse.json({ success: true, data: { email } });
    response.cookies.set(LOCAL_ADMIN_COOKIE, token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24,
    });

    await logAdminActivity({
      adminId: 'local-admin',
      adminEmail: email,
      action: 'admin_login',
      entityType: 'auth',
      entityId: 'local-admin',
      details: { method: 'local-env' },
      ipAddress: ip,
    });

    return response;
  } catch (err) {
    return NextResponse.json(
      { success: false, error: err instanceof Error ? err.message : 'Login failed' },
      { status: 500 }
    );
  }
}
