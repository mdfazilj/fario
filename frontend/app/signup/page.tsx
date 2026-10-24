'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Logo from '@/components/ui/Logo';
import { Eye, EyeOff, User, Mail, Lock, AlertCircle, CheckCircle2, ArrowRight } from 'lucide-react';

export default function SignUpPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error' | 'success'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    // Client-side validations
    const trimmedName = name.trim();
    if (trimmedName.length < 2) {
      setErrorMessage('Full name must be at least 2 characters long.');
      return;
    }
    if (trimmedName.length > 100) {
      setErrorMessage('Full name must not exceed 100 characters.');
      return;
    }
    if (/[\u0000-\u001F\u007F-\u009F]/.test(trimmedName)) {
      setErrorMessage('Full name contains invalid control characters.');
      return;
    }
    if (/[<>{}]/.test(trimmedName)) {
      setErrorMessage('Full name contains invalid characters.');
      return;
    }

    const normalizedEmail = email.trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;
    if (!normalizedEmail || !emailRegex.test(normalizedEmail) || normalizedEmail.length > 254) {
      setErrorMessage('Please provide a valid email address.');
      return;
    }

    if (password.length < 8) {
      setErrorMessage('Password must be at least 8 characters long.');
      return;
    }
    if (password.length > 128) {
      setErrorMessage('Password must not exceed 128 characters.');
      return;
    }
    if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password)) {
      setErrorMessage('Password must contain at least one letter and one number.');
      return;
    }
    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setStatus('loading');

    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), email: email.trim().toLowerCase(), password, confirmPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Registration failed.');
      }

      setStatus('success');
      // Redirect to account dashboard
      setTimeout(() => {
        router.push('/account');
        router.refresh();
      }, 700);
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center bg-[var(--daylight)] px-4 py-12 sm:px-6">
      <div className="w-full max-w-md bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-8 sm:p-10 shadow-card space-y-6">
        <div className="text-center space-y-2">
          <Link href="/" className="inline-flex items-center justify-center mb-1 group">
            <Logo variant="full" className="h-9 transition-opacity group-hover:opacity-90" priority />
          </Link>
          <div>
            <span className="inline-block text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
              New Account
            </span>
            <h1 className="text-2xl font-display font-extrabold text-[var(--ink)] tracking-tight mt-1">
              Create your account
            </h1>
          </div>
        </div>

        {errorMessage && (
          <div className="p-3.5 bg-red-50/80 border border-[var(--danger)]/30 rounded-control flex items-start gap-2.5 text-xs text-[var(--danger)] animate-in fade-in duration-200">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="font-medium leading-relaxed">{errorMessage}</p>
          </div>
        )}

        {status === 'success' && (
          <div className="p-3.5 bg-[var(--mint)] border border-[var(--evergreen)]/30 rounded-control flex items-center gap-2.5 text-xs text-[var(--evergreen)] animate-in fade-in duration-200">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <p className="font-semibold">Account created! Preparing your dashboard...</p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <label
              htmlFor="name"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
            >
              Full Name
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[var(--slate)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Jane Doe"
                required
                autoComplete="name"
                disabled={status === 'loading' || status === 'success'}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] focus:border-[var(--evergreen)] text-[var(--ink)] transition-colors placeholder:text-[var(--slate)]/60 disabled:opacity-60"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="email"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
            >
              Email Address
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-[var(--slate)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                required
                autoComplete="email"
                disabled={status === 'loading' || status === 'success'}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] focus:border-[var(--evergreen)] text-[var(--ink)] transition-colors placeholder:text-[var(--slate)]/60 disabled:opacity-60"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label
              htmlFor="password"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
            >
              Password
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
                disabled={status === 'loading' || status === 'success'}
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
              Confirm Password
            </label>
            <div className="relative">
              <Lock className="w-4 h-4 text-[var(--slate)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="confirmPassword"
                type={showConfirmPassword ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                required
                autoComplete="new-password"
                disabled={status === 'loading' || status === 'success'}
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
            disabled={status === 'loading' || status === 'success'}
            className="w-full mt-2 py-3 text-sm font-semibold text-white bg-[var(--evergreen)] hover:bg-[var(--evergreen-hover)] rounded-control transition-all shadow-xs disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {status === 'loading' ? (
              <span>Creating account...</span>
            ) : (
              <>
                <span>Create Account</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="pt-4 border-t border-[var(--hairline)] text-center text-xs text-[var(--slate)]">
          Already have an account?{' '}
          <Link
            href="/login"
            className="font-semibold text-[var(--evergreen)] hover:underline focus:outline-none"
          >
            Log in here
          </Link>
        </div>
      </div>
    </div>
  );
}
