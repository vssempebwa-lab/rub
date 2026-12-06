'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { supabase } from '@/lib/supabase';
import { toast } from '@/hooks/use-toast';

const MIN_LENGTH = 10;

let verification: ReturnType<typeof supabase.auth.verifyOtp> | null = null;

/**
 * Landing page for Supabase password-recovery links. The client reads the recovery session
 * from the link (detectSessionInUrl), the user picks a new password, and is then sent to sign in.
 */
export function ResetPasswordForm() {
  const router = useRouter();
  const [status, setStatus] = useState<'checking' | 'ready' | 'invalid'>('checking');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const hash = new URLSearchParams(window.location.hash.slice(1));
    const query = new URLSearchParams(window.location.search);
    const linkError = hash.get('error_description') ?? query.get('error_description');

    // Links of the form /admin/reset-password?token_hash=…&type=recovery are verified here
    // (Supabase's recommended reset-email template); older #access_token links are read by the client.
    const tokenHash = query.get('token_hash');
    if (tokenHash && query.get('type') === 'recovery') {
      // The token works once, so never verify it twice (React re-runs effects in development).
      verification ??= supabase.auth.verifyOtp({ token_hash: tokenHash, type: 'recovery' });
      verification.then(async ({ data, error }) => {
        window.history.replaceState(null, '', window.location.pathname);
        const session = data.session ?? (await supabase.auth.getSession()).data.session;
        if (!session) {
          setStatus('invalid');
          toast({ title: 'Reset link not valid', description: error?.message ?? 'Ask for a new link.', variant: 'destructive' });
          return;
        }
        setEmail(session.user.email ?? '');
        setStatus('ready');
      });
    }

    const { data: listener } = supabase.auth.onAuthStateChange((event, session) => {
      if (session && (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
        setEmail(session.user.email ?? '');
        setStatus('ready');
      }
    });

    // Give the client a moment to read the link; without a session the link is expired or used.
    const timer = window.setTimeout(async () => {
      if (tokenHash) return; // verifyOtp above decides the outcome
      const { data } = await supabase.auth.getSession();
      if (data.session) {
        setEmail(data.session.user.email ?? '');
        setStatus('ready');
      } else {
        setStatus('invalid');
        if (linkError) toast({ title: 'Reset link not valid', description: linkError, variant: 'destructive' });
      }
    }, 1200);

    return () => {
      listener.subscription.unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (password.length < MIN_LENGTH) {
      toast({ title: 'Password too short', description: `Use at least ${MIN_LENGTH} characters.`, variant: 'destructive' });
      return;
    }
    if (password !== confirm) {
      toast({ title: 'Passwords do not match', description: 'Type the same password in both boxes.', variant: 'destructive' });
      return;
    }

    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);

    if (error) {
      toast({ title: 'Could not save password', description: error.message, variant: 'destructive' });
      return;
    }

    // Sign out of the recovery session so the next step is a normal admin sign-in.
    await supabase.auth.signOut();
    toast({ title: 'Password saved', description: 'Sign in with your new password.' });
    router.replace('/admin/login');
  }

  return (
    <div className="w-full rounded-2xl border border-white/10 bg-background p-6 shadow-2xl sm:p-7">
      <div className="mb-6">
        <div>
          <h1 className="text-xl font-semibold">Set a new password</h1>
          <p className="text-sm text-muted-foreground">{email || 'Admin account'}</p>
        </div>
      </div>

      {status === 'checking' && <p className="text-sm text-muted-foreground">Checking your reset link…</p>}

      {status === 'invalid' && (
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            This reset link has expired or was already used. Ask for a new one and open it straight away.
          </p>
          <Button variant="outline" className="w-full" onClick={() => router.replace('/admin/login')}>
            Back to sign in
          </Button>
        </div>
      )}

      {status === 'ready' && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label htmlFor="new-password" className="text-sm font-medium">New password</label>
            <div className="relative">
              <Input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={MIN_LENGTH}
                required
                className="pr-10"
              />
              <button
                type="button"
                onClick={() => setShowPassword((shown) => !shown)}
                className="absolute inset-y-0 right-0 flex w-10 items-center justify-center text-muted-foreground hover:text-foreground"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <p className="text-xs text-muted-foreground">At least {MIN_LENGTH} characters.</p>
          </div>
          <div className="space-y-1.5">
            <label htmlFor="confirm-password" className="text-sm font-medium">Confirm password</label>
            <Input
              id="confirm-password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="new-password"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              required
            />
          </div>
          <Button type="submit" className="w-full" disabled={saving}>
            {saving ? 'Saving…' : 'Save password'}
          </Button>
        </form>
      )}
    </div>
  );
}
