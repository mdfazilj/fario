'use client';

import React, { useState } from 'react';

interface WaitlistFormProps {
  productSlug: string;
  productTitle: string;
}

export default function WaitlistForm({ productSlug, productTitle }: WaitlistFormProps) {
  const [email, setEmail] = useState('');
  const [honeypot, setHoneypot] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (honeypot) return; // Silent anti-spam trigger

    if (!email || !email.includes('@')) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    setMessage('');

    try {
      const res = await fetch(`/api/products/${productSlug}/waitlist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || 'Unable to join waitlist');
      }

      setStatus('success');
      setMessage('You are on the list! We will send one email when it launches.');
      setEmail('');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="w-full bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 shadow-shelf">
      {/* Coming Soon Marigold Tag & Price Info */}
      <div className="flex items-center justify-between gap-4 mb-4 pb-4 border-b border-[var(--hairline)]">
        <span className="inline-flex items-center px-3 py-1 text-xs font-bold bg-[var(--marigold)] text-[var(--ink)] rounded-pill uppercase tracking-wider">
          Coming soon
        </span>
        <span className="text-xs text-[var(--slate)] font-medium">
          Price shown at launch
        </span>
      </div>

      <p className="text-sm text-[var(--ink)] font-medium mb-4">
        Join the waitlist to be notified first when <strong className="font-bold">{productTitle}</strong> becomes available.
      </p>

      {status === 'success' ? (
        <div className="p-4 bg-[var(--mint)] border border-[var(--hairline)] rounded-control text-sm font-semibold text-[var(--success)]">
          ✓ {message}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-3">
          {/* Honeypot field (hidden from real users) */}
          <input
            type="text"
            name="website_url"
            value={honeypot}
            onChange={(e) => setHoneypot(e.target.value)}
            className="hidden"
            tabIndex={-1}
            autoComplete="off"
          />

          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="email"
              placeholder="you@email.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="flex-1 px-4 py-2.5 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)] text-[var(--ink)]"
            />
            <button
              type="submit"
              disabled={status === 'loading'}
              className="px-6 py-2.5 text-sm font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95 transition-opacity disabled:opacity-50"
            >
              {status === 'loading' ? 'Joining...' : 'Notify me'}
            </button>
          </div>

          {status === 'error' && (
            <p className="text-xs text-[var(--danger)] font-medium">{message}</p>
          )}

          <p className="text-xs text-[var(--slate)]">
            One email at launch. No payment card or financial data stored.
          </p>
        </form>
      )}
    </div>
  );
}
