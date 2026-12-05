import crypto from 'crypto';
import { cookies } from 'next/headers';
import { createSupabaseServerClient, isSupabaseServerConfigured } from '@/lib/supabase/server';
import { createAdminClient, isSupabaseAdminConfigured } from '@/lib/supabase/admin';
import type { AdminUser } from '@/types';

const LOCAL_ADMIN_COOKIE = 'tld_local_admin_session';

function getAllowlist(): string[] {
  const raw = process.env.ADMIN_ALLOWLIST_EMAILS || '';
  return raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

export function isEmailAllowlisted(email: string): boolean {
  const list = getAllowlist();
  if (list.length === 0) return true; // Enforced via admin_profiles table when allowlist env is empty
  return list.includes(email.toLowerCase());
}

export function isLocalAdminAuthEnabled(): boolean {
  return Boolean(
    !isSupabaseServerConfigured() &&
      process.env.LOCAL_ADMIN_EMAIL &&
      process.env.LOCAL_ADMIN_PASSWORD
  );
}

function getLocalSessionSecret(): string {
  return (
    process.env.LOCAL_SESSION_SECRET ||
    crypto
      .createHash('sha256')
      .update(`${process.env.LOCAL_ADMIN_EMAIL || ''}:${process.env.LOCAL_ADMIN_PASSWORD || ''}`)
      .digest('hex')
  );
}

export function signLocalAdminToken(email: string): string {
  const exp = Date.now() + 1000 * 60 * 60 * 24; // 24h
  const payload = Buffer.from(JSON.stringify({ email, exp })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getLocalSessionSecret())
    .update(payload)
    .digest('base64url');
  return `${payload}.${sig}`;
}

export function verifyLocalAdminToken(token: string): { email: string } | null {
  if (!isLocalAdminAuthEnabled()) return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', getLocalSessionSecret())
    .update(payload)
    .digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email: string;
      exp: number;
    };
    if (!parsed.exp || parsed.exp < Date.now()) return null;
    if (parsed.email.toLowerCase() !== process.env.LOCAL_ADMIN_EMAIL!.toLowerCase()) return null;
    return { email: parsed.email };
  } catch {
    return null;
  }
}

export async function getAuthenticatedAdmin(): Promise<AdminUser | null> {
  if (isSupabaseServerConfigured()) {
    try {
      const supabase = createSupabaseServerClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !user.email) return null;
      if (!isEmailAllowlisted(user.email)) return null;

      if (isSupabaseAdminConfigured()) {
        const admin = createAdminClient();
        const { data: profile } = await admin
          .from('admin_profiles')
          .select('*')
          .eq('id', user.id)
          .single();

        if (!profile || !profile.is_active) return null;
        if (!['super-admin', 'admin', 'manager'].includes(profile.role)) return null;

        return {
          id: profile.id,
          email: profile.email,
          name: profile.name,
          role: profile.role,
          isActive: profile.is_active,
          lastLogin: profile.last_login,
          createdAt: profile.created_at,
          updatedAt: profile.updated_at,
        };
      }
    } catch {
      return null;
    }
    return null;
  }

  // Local preview mode (strictly requires LOCAL_ADMIN_EMAIL & LOCAL_ADMIN_PASSWORD in env)
  if (!isLocalAdminAuthEnabled()) return null;
  const cookieStore = cookies();
  const token = cookieStore.get(LOCAL_ADMIN_COOKIE)?.value;
  if (!token) return null;
  const verified = verifyLocalAdminToken(token);
  if (!verified) return null;

  return {
    id: 'local-admin',
    email: verified.email,
    name: 'Administrator',
    role: 'super-admin',
    isActive: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}

export { LOCAL_ADMIN_COOKIE };
