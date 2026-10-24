'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/ui/Logo';
import { Mail, AlertCircle, CheckCircle2, ArrowLeft, ArrowRight } from 'lucide-react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');

    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');

    try {
      const res = await fetch('/api/auth/forgot-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim().toLowerCase() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Unable to process request.');
      }

      setStatus('success');
      setMessage(data.message || 'If an account exists with this email address, password reset instructions have been sent.');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center bg-[var(--daylight)] px-4 py-12 sm:px-6">
      <div className="w-full max-w-md bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-8 sm:p-10 shadow-card space-y-6">
        <div className="text-center space-y-3">
          <Link href="/" className="inline-flex items-center justify-center mb-2 group">
            <Logo variant="full" className="h-9 transition-opacity group-hover:opacity-90" priority />
          </Link>
          <span className="inline-block text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
            Account Recovery
          </span>
          <h1 className="text-2xl font-display font-extrabold text-[var(--ink)] tracking-tight">
            Reset your password
          </h1>
          <p className="text-xs sm:text-sm text-[var(--slate)] font-normal leading-relaxed">
            Enter the email associated with your Fairo account and we&apos;ll send you a secure link to reset your password.
          </p>
        </div>

        {status === 'success' ? (
          <div className="p-5 bg-[var(--mint)] border border-[var(--evergreen)]/20 rounded-panel space-y-3 text-center animate-in fade-in duration-300">
            <div className="w-10 h-10 rounded-full bg-[var(--evergreen)]/10 text-[var(--evergreen)] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <h3 className="text-sm font-bold text-[var(--ink)]">Check your inbox</h3>
            <p className="text-xs text-[var(--slate)] leading-relaxed">
              {message}
            </p>
            <div className="pt-2">
              <Link
                href="/login"
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--evergreen)] hover:underline"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                Return to sign in
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {status === 'error' && (
              <div className="p-3.5 bg-red-50/80 border border-[var(--danger)]/30 rounded-control flex items-start gap-2.5 text-xs text-[var(--danger)] animate-in fade-in duration-200">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <p className="font-medium leading-relaxed">{message}</p>
              </div>
            )}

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

            <button
              type="submit"
              disabled={status === 'loading'}
              className="w-full mt-2 py-3 text-sm font-semibold text-white bg-[var(--evergreen)] hover:bg-[var(--evergreen-hover)] rounded-control transition-all shadow-xs disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {status === 'loading' ? (
                <span>Sending reset link...</span>
              ) : (
                <>
                  <span>Send Reset Link</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="pt-4 border-t border-[var(--hairline)] text-center text-xs text-[var(--slate)]">
              Remember your password?{' '}
              <Link
                href="/login"
                className="font-semibold text-[var(--evergreen)] hover:underline focus:outline-none"
              >
                Back to sign in
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
