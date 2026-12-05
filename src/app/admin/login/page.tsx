'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { Lock, Loader2, ShieldCheck } from 'lucide-react';
import { createClient, isSupabaseConfigured } from '@/lib/supabase/client';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });
      const json = (await res.json()) as { success: boolean; error?: string };
      if (!res.ok || !json.success) {
        toast.error(json.error || 'Authentication failed.');
        return;
      }
      toast.success('Authenticated.');
      router.push('/admin/dashboard');
      router.refresh();
    } catch {
      toast.error('Unable to sign in.');
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (!isSupabaseConfigured()) {
      toast.error('Supabase OAuth is only available when Supabase environment keys are configured.');
      return;
    }
    const supabase = createClient();
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: `${window.location.origin}/admin/dashboard`,
      },
    });
    if (error) toast.error(error.message);
  };

  return (
    <main className="min-h-screen bg-obsidian text-pearl flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md border border-gold/30 bg-carbon/85 backdrop-blur-xl p-8 sm:p-10 shadow-glass-gold">
        <div className="text-center mb-8">
          <div className="inline-flex h-12 w-12 items-center justify-center border border-gold/40 bg-obsidian text-gold mb-4">
            <Lock className="w-5 h-5" />
          </div>
          <p className="caption mb-2">Restricted Portal</p>
          <h1 className="font-heading text-3xl text-pearl">Administrator Sign In</h1>
          <p className="text-xs text-pearl/60 mt-2">
            Authorized personnel only. No public registration is permitted.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label htmlFor="admin-email" className="label-luxury">
              Administrator Email
            </label>
            <input
              id="admin-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input-luxury"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="label-luxury">
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              required
              minLength={8}
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input-luxury"
            />
          </div>

          <button type="submit" disabled={loading} className="btn-primary w-full">
            <span className="flex items-center justify-center gap-2">
              {loading && <Loader2 className="w-4 h-4 animate-spin" />}
              {loading ? 'Verifying...' : 'Sign In to Dashboard'}
            </span>
          </button>
        </form>

        {isSupabaseConfigured() && (
          <div className="mt-5 pt-5 border-t border-white/10">
            <button
              type="button"
              onClick={handleGoogleSignIn}
              className="btn-secondary w-full text-xs"
            >
              <span className="flex items-center justify-center gap-2">
                <ShieldCheck className="w-4 h-4 text-gold" /> Continue with Authorized Google Account
              </span>
            </button>
          </div>
        )}

        <div className="mt-6 text-center">
          <Link href="/" className="text-xs text-pearl/55 hover:text-gold transition-colors">
            &larr; Return to Public Website
          </Link>
        </div>
      </div>
    </main>
  );
}
