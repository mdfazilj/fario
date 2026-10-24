'use client';

import React, { useState } from 'react';
import MaskedHeading from '@/components/motion/MaskedHeading';
import { Send, CheckCircle2, AlertCircle } from 'lucide-react';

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

      if (!res.ok) throw new Error('Failed to send message. Please verify fields and try again.');

      setStatus('success');
      setMessage('Thank you for reaching out. Your note has been safely received.');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <div className="w-full max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <header className="space-y-4 border-b border-[var(--hairline)] pb-8 text-center flex flex-col items-center">
        <span className="text-[11px] font-bold text-[var(--evergreen)] uppercase tracking-wider font-mono">
          Direct Line
        </span>
        <MaskedHeading
          lines={['Contact & Conversation']}
          as="h1"
          className="font-display font-extrabold text-4xl sm:text-5xl text-[var(--ink)] tracking-tight leading-tight text-center"
        />
        <p className="text-base sm:text-lg text-[var(--slate)] font-normal leading-relaxed max-w-xl mx-auto text-center">
          Have a question about an essay, digital resource, or collaboration? Send a direct note below.
        </p>
      </header>

      {status === 'success' ? (
        <div className="p-8 bg-[var(--mint)] border border-[var(--evergreen)]/20 rounded-panel text-sm font-semibold text-[var(--success)] space-y-2 animate-in fade-in duration-300 w-full text-center">
          <div className="flex items-center justify-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-[var(--evergreen)]" />
            <span className="text-base font-bold text-[var(--ink)]">Message Received</span>
          </div>
          <p className="text-xs text-[var(--slate)]">{message}</p>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit}
          className="p-8 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-subtle space-y-6 w-full"
        >
            <div className="space-y-2">
              <label
                htmlFor="name"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
              >
                Your Name
              </label>
              <input
                id="name"
                type="text"
                name="name"
                required
                placeholder="Jane Doe"
                className="w-full px-4 py-2.5 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] focus:border-[var(--evergreen)] text-[var(--ink)] transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="email"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
              >
                Your Email
              </label>
              <input
                id="email"
                type="email"
                name="email"
                required
                placeholder="you@domain.com"
                className="w-full px-4 py-2.5 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] focus:border-[var(--evergreen)] text-[var(--ink)] transition-colors"
              />
            </div>

            <div className="space-y-2">
              <label
                htmlFor="message"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
              >
                Message
              </label>
              <textarea
                id="message"
                name="message"
                rows={5}
                required
                placeholder="What would you like to discuss?"
                className="w-full px-4 py-2.5 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] focus:border-[var(--evergreen)] text-[var(--ink)] transition-colors"
              />
            </div>

            {status === 'error' && (
              <div className="flex items-center gap-2 text-xs text-[var(--danger)] font-medium">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={status === 'loading'}
              className="btn-evergreen w-full py-3 text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              {status === 'loading' ? 'Sending message...' : 'Send Message'}
            </button>
          </form>
        )}
      </div>
    );
  }
