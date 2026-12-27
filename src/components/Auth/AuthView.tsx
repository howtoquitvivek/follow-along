import { useState } from 'react';
import type { User } from 'firebase/auth';
import { MailCheck, RefreshCw } from 'lucide-react';
import {
  createAccountWithEmail,
  formatAuthError,
  refreshCurrentUser,
  resendVerificationEmail,
  sendPasswordReset,
  signInWithEmail,
  signInWithGoogleNative,
  signOutUser,
} from '../../services/authService';
import { AlertBanner } from '../Alert/AlertBanner';
import { BrandLogo } from '../Brand/BrandLogo';

interface AuthViewProps {
  unverifiedUser: User | null;
  onAuthReady: (user: User) => void;
}

type AuthMode = 'signin' | 'signup' | 'forgot';

export function AuthView({ unverifiedUser, onAuthReady }: AuthViewProps) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  if (unverifiedUser && !unverifiedUser.emailVerified) {
    const handleCheckVerified = async () => {
      setError(null);
      setNotice(null);
      setLoading(true);
      try {
        const refreshed = await refreshCurrentUser();
        if (refreshed?.emailVerified) {
          onAuthReady(refreshed);
        } else {
          setError(
            'Your email is not verified yet. Please click the link in your inbox, then tap Continue.'
          );
        }
      } catch (err) {
        setError(formatAuthError(err));
      } finally {
        setLoading(false);
      }
    };

    const handleResend = async () => {
      setError(null);
      setNotice(null);
      setLoading(true);
      try {
        await resendVerificationEmail();
        setNotice('Verification email sent. Check your inbox and spam folder.');
      } catch (err) {
        setError(formatAuthError(err));
      } finally {
        setLoading(false);
      }
    };

    return (
      <div className="min-h-screen bg-[#F7F8FA] text-[#111827]">
        <main className="mx-auto max-w-md px-4 py-10 pt-[max(2.5rem,env(safe-area-inset-top))] space-y-6">
          <div className="flex items-center gap-3">
            <BrandLogo size="lg" />
            <div>
              <h1 className="font-display text-[26px] font-semibold text-[#263D5A]">
                Follow Along
              </h1>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B5563]">
                Skin · Lifestyle · Progress
              </p>
            </div>
          </div>

          <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-4 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
            <div className="flex items-center gap-2 text-[#263D5A]">
              <MailCheck className="h-5 w-5" />
              <h2 className="text-lg font-semibold text-[#111827]">
                Verify your email
              </h2>
            </div>
            <p className="text-sm text-[#4B5563]">
              We sent a verification link to{' '}
              <span className="font-semibold text-[#111827]">
                {unverifiedUser.email}
              </span>
              . Verify your address to continue.
            </p>

            {error && <AlertBanner variant="danger">{error}</AlertBanner>}
            {notice && <AlertBanner variant="success">{notice}</AlertBanner>}

            <div className="space-y-2.5">
              <button
                type="button"
                disabled={loading}
                onClick={handleCheckVerified}
                className="min-h-[46px] w-full rounded-xl bg-[#263D5A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E3149] disabled:opacity-60"
              >
                {loading ? 'Checking...' : "I've verified — Continue"}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleResend}
                className="inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-xl border border-[#D1D5DB] bg-white px-4 py-2 text-sm font-semibold text-[#263D5A] hover:bg-[#EBF1F6] disabled:opacity-60"
              >
                <RefreshCw className="h-4 w-4" />
                Resend verification email
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={() => {
                  void signOutUser();
                }}
                className="w-full py-2 text-xs font-semibold text-[#4B5563] hover:text-[#111827]"
              >
                Use a different account
              </button>
            </div>
          </section>
        </main>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      if (mode === 'forgot') {
        await sendPasswordReset(email);
        setNotice(
          'Password reset email sent. Check your inbox and return here to sign in.'
        );
        setMode('signin');
      } else if (mode === 'signup') {
        const user = await createAccountWithEmail(email, password);
        onAuthReady(user);
      } else {
        const user = await signInWithEmail(email, password);
        onAuthReady(user);
      }
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setError(null);
    setNotice(null);
    setLoading(true);
    try {
      const user = await signInWithGoogleNative();
      onAuthReady(user);
    } catch (err) {
      setError(formatAuthError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F8FA] text-[#111827]">
      <main className="mx-auto max-w-md px-4 py-10 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] space-y-6">
        <header className="space-y-2">
          <div className="flex items-center gap-3">
            <BrandLogo size="lg" />
            <div>
              <h1 className="font-display text-[26px] font-semibold tracking-tight text-[#263D5A]">
                Follow Along
              </h1>
              <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#4B5563]">
                Skin · Lifestyle · Progress
              </p>
            </div>
          </div>
          <p className="text-sm text-[#4B5563]">
            Sign in or create an account to sync your routines and lifestyle
            records across devices.
          </p>
        </header>

        <section className="rounded-2xl border border-[#D1D5DB] bg-white p-5 space-y-4 shadow-[0_1px_3px_rgba(17,24,39,0.06)]">
          {/* Mode Switch */}
          {mode !== 'forgot' && (
            <div
              role="tablist"
              className="grid grid-cols-2 gap-1 rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                onClick={() => {
                  setMode('signin');
                  setError(null);
                }}
                className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'signin'
                    ? 'bg-[#263D5A] text-white'
                    : 'text-[#4B5563] hover:bg-white'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signup'}
                onClick={() => {
                  setMode('signup');
                  setError(null);
                }}
                className={`min-h-[36px] rounded-lg text-xs font-semibold transition-colors ${
                  mode === 'signup'
                    ? 'bg-[#263D5A] text-white'
                    : 'text-[#4B5563] hover:bg-white'
                }`}
              >
                Create Account
              </button>
            </div>
          )}

          {error && <AlertBanner variant="danger">{error}</AlertBanner>}
          {notice && <AlertBanner variant="success">{notice}</AlertBanner>}

          <form onSubmit={handleSubmit} className="space-y-3">
            <label className="block space-y-1">
              <span className="text-xs font-medium text-[#4B5563]">Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2.5 text-sm text-[#111827]"
              />
            </label>

            {mode !== 'forgot' && (
              <label className="block space-y-1">
                <span className="text-xs font-medium text-[#4B5563]">
                  Password
                </span>
                <input
                  type="password"
                  required
                  minLength={6}
                  autoComplete={
                    mode === 'signup' ? 'new-password' : 'current-password'
                  }
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="At least 6 characters"
                  className="w-full rounded-xl border border-[#D1D5DB] bg-[#F1F3F5] px-3 py-2.5 text-sm text-[#111827]"
                />
              </label>
            )}

            <button
              type="submit"
              disabled={loading}
              className="min-h-[46px] w-full rounded-xl bg-[#263D5A] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1E3149] disabled:opacity-60"
            >
              {loading
                ? 'Please wait...'
                : mode === 'forgot'
                  ? 'Send password reset email'
                  : mode === 'signup'
                    ? 'Create account'
                    : 'Sign in'}
            </button>
          </form>

          <div className="flex items-center justify-between text-xs">
            {mode === 'signin' ? (
              <button
                type="button"
                onClick={() => {
                  setMode('forgot');
                  setError(null);
                  setNotice(null);
                }}
                className="font-semibold text-[#263D5A] hover:underline"
              >
                Forgot password?
              </button>
            ) : mode === 'forgot' ? (
              <button
                type="button"
                onClick={() => {
                  setMode('signin');
                  setError(null);
                  setNotice(null);
                }}
                className="font-semibold text-[#263D5A] hover:underline"
              >
                Back to Sign In
              </button>
            ) : (
              <span className="text-[#4B5563]">
                You&apos;ll receive a verification link by email.
              </span>
            )}
          </div>

          {mode !== 'forgot' && (
            <>
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-[#D1D5DB]" />
                <span className="mx-3 shrink text-xs font-medium text-[#4B5563]">
                  or
                </span>
                <div className="flex-grow border-t border-[#D1D5DB]" />
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleSignIn}
                className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-[#D1D5DB] bg-white px-4 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F1F3F5] disabled:opacity-60"
              >
                Continue with Google
              </button>
              <p className="text-center text-[11px] text-[#4B5563]">
                Google Sign-In also enables private Skin Progress photo storage
                in your own Google Drive.
              </p>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
