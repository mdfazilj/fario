'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@fairo.example');
  const [password, setPassword] = useState('admin123');
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus('loading');
    setMessage('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Login failed');
      }

      router.push('/admin/dashboard');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Invalid email or password');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--daylight)] px-4">
      <div className="w-full max-w-sm bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-8 shadow-shelf space-y-6">
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-[3px] h-5 mb-2">
            <span className="w-1.5 h-5 bg-[#0F7C8A] rounded-xs" />
            <span className="w-1.5 h-5 bg-[#F6B82E] rounded-xs" />
            <span className="w-1.5 h-5 bg-[#EE6C57] rounded-xs" />
          </div>
          <h1 className="font-display font-bold text-2xl text-[var(--ink)]">
            Fairo CMS
          </h1>
          <p className="text-xs text-[var(--slate)]">
            Sign in to manage your journal essays, shelf products, and audience.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
              Email Address
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full px-3 py-2 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)]"
            />
          </div>

          <div className="space-y-1">
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full px-3 py-2 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)]"
            />
          </div>

          {status === 'error' && (
            <p className="text-xs text-[var(--danger)] font-semibold">{message}</p>
          )}

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full py-2.5 text-sm font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95 transition-opacity disabled:opacity-50"
          >
            {status === 'loading' ? 'Signing in...' : 'Sign in to CMS'}
          </button>
        </form>

        <div className="p-3 bg-[var(--mint)] border border-[var(--hairline)] rounded-control text-xs text-[var(--lagoon)]">
          <strong>Default Demo Credentials:</strong>
          <br />
          Email: <code className="font-code">admin@fairo.example</code>
          <br />
          Password: <code className="font-code">admin123</code>
        </div>
      </div>
    </div>
  );
}
