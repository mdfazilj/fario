'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Logo from '@/components/ui/Logo';
import { Eye, EyeOff, Lock, AlertCircle, CheckCircle2, ArrowRight, ArrowLeft } from 'lucide-react';

function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token') || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  if (!token) {
    return (
      <div className="w-full max-w-md bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-8 sm:p-10 shadow-card space-y-6 text-center">
        <div className="w-12 h-12 rounded-full bg-red-100 text-[var(--danger)] flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <h1 className="text-xl font-display font-extrabold text-[var(--ink)]">
          Missing Reset Link
        </h1>
        <p className="text-xs sm:text-sm text-[var(--slate)] leading-relaxed">
          No password reset token was provided. Please use the complete link sent to your email address or request a new reset link.
        </p>
        <div className="pt-2">
          <Link
            href="/forgot-password"
            className="btn-evergreen inline-flex items-center gap-2 text-xs font-semibold py-2.5 px-4 shadow-xs"
          >
            Request New Reset Link
          </Link>
        </div>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    if (password.length < 8) {
      setStatus('error');
      setMessage('Password must be at least 8 characters long.');
      return;
    }

    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setStatus('error');
      setMessage('Password must contain at least one letter and one number.');
      return;
    }

    if (password !== confirmPassword) {
      setStatus('error');
      setMessage('Passwords do not match.');
      return;
    }

    setStatus('loading');

    try {
      const res = await fetch('/api/auth/reset-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ token, password, confirmPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to reset password.');
      }

      setStatus('success');
      setMessage(data.message || 'Your password has been successfully reset.');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Failed to reset password. The link may have expired.');
    }
  };

  return (
    <div className="w-full max-w-md bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-8 sm:p-10 shadow-card space-y-6">
      <div className="text-center space-y-3">
        <Link href="/" className="inline-flex items-center justify-center mb-2 group">
          <Logo variant="full" className="h-9 transition-opacity group-hover:opacity-90" priority />
        </Link>
        <span className="inline-block text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
          Security Update
        </span>
        <h1 className="text-2xl font-display font-extrabold text-[var(--ink)] tracking-tight">
          Create new password
        </h1>
        <p className="text-xs sm:text-sm text-[var(--slate)] font-normal leading-relaxed">
          Please enter your new password below. Make sure it is secure and memorable.
        </p>
      </div>

      {status === 'success' ? (
        <div className="p-6 bg-[var(--mint)] border border-[var(--evergreen)]/20 rounded-panel space-y-4 text-center animate-in fade-in duration-300">
          <div className="w-12 h-12 rounded-full bg-[var(--evergreen)]/15 text-[var(--evergreen)] flex items-center justify-center mx-auto">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h2 className="text-base font-bold text-[var(--ink)]">Password Reset Complete</h2>
          <p className="text-xs text-[var(--slate)] leading-relaxed">
            {message}
          </p>
          <div className="pt-2">
            <Link
              href="/login"
              className="btn-evergreen inline-flex items-center gap-2 text-xs font-semibold py-2.5 px-5 shadow-xs"
            >
              <span>Sign In with New Password</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {status === 'error' && (
            <div className="p-3.5 bg-red-50/80 border border-[var(--danger)]/30 rounded-control flex items-start gap-2.5 text-xs text-[var(--danger)] animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-medium leading-relaxed">{message}</p>
                <Link
                  href="/forgot-password"
                  className="font-bold underline inline-block text-[11px] text-[var(--danger)]"
                >
                  Request another reset link &rarr;
                </Link>
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
            >
              New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--slate)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                required
                autoComplete="new-password"
                disabled={status === 'loading'}
                className="w-full pl-10 pr-10 py-2.5 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] focus:border-[var(--evergreen)] text-[var(--ink)] transition-colors placeholder:text-[var(--slate)]/60 disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                tabIndex={-1}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="p-1.5 text-[var(--slate)] hover:text-[var(--ink)] absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            <p className="text-[11px] text-[var(--slate)]">Must be 8+ characters with at least one letter and number.</p>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="confirmPassword"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
            >
              Confirm New Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--slate)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your new password"
                required
                autoComplete="new-password"
                disabled={status === 'loading'}
                className="w-full pl-10 pr-10 py-2.5 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] focus:border-[var(--evergreen)] text-[var(--ink)] transition-colors placeholder:text-[var(--slate)]/60 disabled:opacity-60"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                tabIndex={-1}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                className="p-1.5 text-[var(--slate)] hover:text-[var(--ink)] absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full mt-2 py-3 text-sm font-semibold text-white bg-[var(--evergreen)] hover:bg-[var(--evergreen-hover)] rounded-control transition-all shadow-xs disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {status === 'loading' ? (
              <span>Updating password...</span>
            ) : (
              <>
                <span>Save New Password</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          <div className="pt-4 border-t border-[var(--hairline)] text-center text-xs text-[var(--slate)]">
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 font-semibold text-[var(--evergreen)] hover:underline focus:outline-none"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Back to sign in
            </Link>
          </div>
        </form>
      )}
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <div className="min-h-[82vh] flex items-center justify-center bg-[var(--daylight)] px-4 py-12 sm:px-6">
      <Suspense fallback={<div className="text-xs text-[var(--slate)]">Loading...</div>}>
        <ResetPasswordForm />
      </Suspense>
    </div>
  );
}
