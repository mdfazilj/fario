'use client';

import React, { useState, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import Logo from '@/components/ui/Logo';
import { Eye, EyeOff, Mail, Lock, AlertCircle, ArrowRight } from 'lucide-react';

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get('next') || '/account';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    if (!email || !password) {
      setErrorMessage('Please enter both email and password.');
      return;
    }

    setStatus('loading');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase(), password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Invalid email or password.');
      }

      // Check role - if admin, optionally route to admin dashboard, else nextUrl
      if (data.user?.role === 'admin' && !searchParams.get('next')) {
        router.push('/admin/dashboard');
      } else {
        router.push(nextUrl);
      }
      router.refresh();
    } catch (err: any) {
      setStatus('error');
      setErrorMessage(err.message || 'Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="w-full max-w-md bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-8 sm:p-10 shadow-card space-y-6">
      <div className="text-center space-y-2">
        <Link href="/" className="inline-flex items-center justify-center mb-1 group">
          <Logo variant="full" className="h-9 transition-opacity group-hover:opacity-90" priority />
        </Link>
        <div>
          <span className="inline-block text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
            Welcome Back
          </span>
          <h1 className="text-2xl font-display font-extrabold text-[var(--ink)] tracking-tight mt-1">
            Sign in to Fairo
          </h1>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3.5 bg-red-50/80 border border-[var(--danger)]/30 rounded-control flex items-start gap-2.5 text-xs text-[var(--danger)] animate-in fade-in duration-200">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <p className="font-medium leading-relaxed">{errorMessage}</p>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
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
              disabled={status === 'loading'}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] focus:border-[var(--evergreen)] text-[var(--ink)] transition-colors placeholder:text-[var(--slate)]/60 disabled:opacity-60"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label
              htmlFor="password"
              className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
            >
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs text-[var(--evergreen)] hover:underline font-medium"
            >
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <Lock className="w-4 h-4 text-[var(--slate)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="password"
              type={showPassword ? 'text' : 'password'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password"
              required
              autoComplete="current-password"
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
        </div>

        <button
          type="submit"
          disabled={status === 'loading'}
          className="w-full mt-2 py-3 text-sm font-semibold text-white bg-[var(--evergreen)] hover:bg-[var(--evergreen-hover)] rounded-control transition-all shadow-xs disabled:opacity-50 flex items-center justify-center gap-2"
        >
          {status === 'loading' ? (
            <span>Signing in...</span>
          ) : (
            <>
              <span>Sign In</span>
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>
      </form>

      <div className="pt-4 border-t border-[var(--hairline)] text-center text-xs text-[var(--slate)]">
        Don&apos;t have an account yet?{' '}
        <Link
          href="/signup"
          className="font-semibold text-[var(--evergreen)] hover:underline focus:outline-none"
        >
          Sign up here
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[82vh] flex items-center justify-center bg-[var(--daylight)] px-4 py-12 sm:px-6">
      <Suspense fallback={<div className="text-xs text-[var(--slate)]">Loading...</div>}>
        <LoginForm />
      </Suspense>
    </div>
  );
}
