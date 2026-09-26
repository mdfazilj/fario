'use client';

import React, { useState } from 'react';

export default function ContactPage() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      message: formData.get('message'),
    };

    setStatus('loading');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error('Failed to send message');

      setStatus('success');
      setMessage('Thank you for reaching out. Your message has been saved.');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Something went wrong.');
    }
  };

  return (
    <div className="max-w-reading mx-auto px-4 py-12 space-y-8">
      <header className="space-y-3 border-b border-[var(--hairline)] pb-6">
        <h1 className="font-display font-bold text-4xl text-[var(--ink)]">
          Contact Us
        </h1>
        <p className="text-base text-[var(--slate)] font-medium">
          Have a question about an essay, product, or consultation? Send a direct note below.
        </p>
      </header>

      {status === 'success' ? (
        <div className="p-6 bg-[var(--mint)] border border-[var(--hairline)] rounded-panel text-sm font-semibold text-[var(--success)]">
          ✓ {message}
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="p-8 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-shelf space-y-6">
          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
              Your Name
            </label>
            <input
              type="text"
              name="name"
              required
              placeholder="Jane Doe"
              className="w-full px-4 py-3 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
              Your Email
            </label>
            <input
              type="email"
              name="email"
              required
              placeholder="you@domain.com"
              className="w-full px-4 py-3 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)]"
            />
          </div>

          <div className="space-y-2">
            <label className="block text-xs font-bold uppercase tracking-wider text-[var(--ink)]">
              Message
            </label>
            <textarea
              name="message"
              rows={5}
              required
              placeholder="What would you like to discuss?"
              className="w-full px-4 py-3 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-2 focus:ring-[var(--lagoon)]"
            />
          </div>

          {status === 'error' && (
            <p className="text-xs text-[var(--danger)] font-semibold">{message}</p>
          )}

          <button
            type="submit"
            disabled={status === 'loading'}
            className="w-full py-3.5 text-sm font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95 transition-opacity disabled:opacity-50"
          >
            {status === 'loading' ? 'Sending...' : 'Send Message'}
          </button>
        </form>
      )}
    </div>
  );
}
