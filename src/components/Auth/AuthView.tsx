import { useState } from 'react';
import type { User } from 'firebase/auth';
import { Lock, Mail, MailCheck, RefreshCw, ShieldCheck } from 'lucide-react';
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

function GoogleMark() {
  return (
    <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
      />
    </svg>
  );
}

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
          <div className="flex flex-col items-center text-center gap-2.5">
            <BrandLogo size="lg" />
            <div>
              <h1 className="font-display text-[28px] font-semibold text-[#263D5A]">
                Follow Along
              </h1>
              <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4B5563]">
                Skin · Lifestyle · Progress
              </p>
            </div>
          </div>

          <section className="rounded-3xl border border-[#D1D5DB] bg-white p-6 space-y-4 shadow-[0_4px_16px_rgba(17,24,39,0.06)]">
            <div className="flex items-center gap-2.5 text-[#263D5A]">
              <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#EBF2F8]">
                <MailCheck className="h-5 w-5 text-[#275382]" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-[#111827]">
                  Verify your email
                </h2>
                <p className="text-xs text-[#4B5563]">{unverifiedUser.email}</p>
              </div>
            </div>
            <p className="text-sm leading-relaxed text-[#4B5563]">
              Click the verification link we sent to your inbox, then continue
              below.
            </p>

            {error && <AlertBanner variant="danger">{error}</AlertBanner>}
            {notice && <AlertBanner variant="success">{notice}</AlertBanner>}

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={loading}
                onClick={handleCheckVerified}
                className="min-h-[48px] w-full rounded-2xl bg-[#263D5A] px-4 py-3 text-sm font-semibold text-white hover:bg-[#1E3149] disabled:opacity-60"
              >
                {loading ? 'Checking...' : "I've verified — Continue"}
              </button>
              <button
                type="button"
                disabled={loading}
                onClick={handleResend}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-1.5 rounded-2xl border border-[#D1D5DB] bg-[#F7F8FA] px-4 py-2 text-sm font-semibold text-[#263D5A] hover:bg-[#EBF1F6] disabled:opacity-60"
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
      <main className="mx-auto max-w-md px-4 py-8 pt-[max(2.5rem,env(safe-area-inset-top))] pb-[max(2rem,env(safe-area-inset-bottom))] space-y-6">
        <header className="flex flex-col items-center text-center space-y-2.5">
          <BrandLogo size="lg" />
          <div>
            <h1 className="font-display text-[28px] font-semibold tracking-tight text-[#263D5A]">
              Follow Along
            </h1>
            <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#4B5563]">
              Skin · Lifestyle · Progress
            </p>
          </div>
          <p className="max-w-xs text-sm leading-relaxed text-[#4B5563]">
            A calm, private space for your daily routines and habits.
          </p>
        </header>

        <section className="rounded-3xl border border-[#D1D5DB] bg-white p-6 space-y-4 shadow-[0_4px_16px_rgba(17,24,39,0.06)]">
          {/* Mode Switch */}
          {mode !== 'forgot' ? (
            <div
              role="tablist"
              className="grid grid-cols-2 gap-1 rounded-2xl border border-[#D1D5DB] bg-[#F1F3F5] p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={mode === 'signin'}
                onClick={() => {
                  setMode('signin');
                  setError(null);
                }}
                className={`min-h-[38px] rounded-xl text-xs font-semibold transition-colors ${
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
                className={`min-h-[38px] rounded-xl text-xs font-semibold transition-colors ${
                  mode === 'signup'
                    ? 'bg-[#263D5A] text-white'
                    : 'text-[#4B5563] hover:bg-white'
                }`}
              >
                Create Account
              </button>
            </div>
          ) : (
            <div>
              <h2 className="text-lg font-semibold text-[#111827]">
                Reset password
              </h2>
              <p className="text-xs text-[#4B5563]">
                Enter your email to receive a reset link.
              </p>
            </div>
          )}

          {error && <AlertBanner variant="danger">{error}</AlertBanner>}
          {notice && <AlertBanner variant="success">{notice}</AlertBanner>}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            <label className="block space-y-1">
              <span className="text-xs font-semibold text-[#4B5563]">
                Email
              </span>
              <div className="relative flex items-center">
                <Mail className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#4B5563]" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full rounded-2xl border border-[#D1D5DB] bg-[#F1F3F5] py-2.5 pl-10 pr-3.5 text-sm text-[#111827]"
                />
              </div>
            </label>

            {mode !== 'forgot' && (
              <label className="block space-y-1">
                <span className="text-xs font-semibold text-[#4B5563]">
                  Password
                </span>
                <div className="relative flex items-center">
                  <Lock className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#4B5563]" />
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
                    className="w-full rounded-2xl border border-[#D1D5DB] bg-[#F1F3F5] py-2.5 pl-10 pr-3.5 text-sm text-[#111827]"
                  />
                </div>
              </label>
            )}

            <button
              type="submit"
              disabled={loading}
              className="min-h-[48px] w-full rounded-2xl bg-[#263D5A] px-4 py-3 text-sm font-semibold text-white shadow-sm hover:bg-[#1E3149] disabled:opacity-60"
            >
              {loading
                ? 'Please wait...'
                : mode === 'forgot'
                  ? 'Send reset email'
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
                We&apos;ll send a verification link to your email.
              </span>
            )}
          </div>

          {mode !== 'forgot' && (
            <>
              <div className="relative flex items-center py-1">
                <div className="flex-grow border-t border-[#D1D5DB]" />
                <span className="mx-3 shrink text-xs font-medium text-[#4B5563]">
                  or continue with
                </span>
                <div className="flex-grow border-t border-[#D1D5DB]" />
              </div>

              <button
                type="button"
                disabled={loading}
                onClick={handleGoogleSignIn}
                className="inline-flex min-h-[48px] w-full items-center justify-center gap-2.5 rounded-2xl border border-[#D1D5DB] bg-white px-4 py-2.5 text-sm font-semibold text-[#111827] hover:bg-[#F1F3F5] disabled:opacity-60"
              >
                <GoogleMark />
                <span>Google</span>
              </button>
            </>
          )}
        </section>

        <p className="flex items-center justify-center gap-1.5 text-center text-xs text-[#4B5563]">
          <ShieldCheck className="h-3.5 w-3.5 text-[#587A9B]" />
          Your data is encrypted and private to your account.
        </p>
      </main>
    </div>
  );
}
