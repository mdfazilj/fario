'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Logo from '@/components/ui/Logo';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setStatus('error');
      setMessage('Please enter a valid email address.');
      return;
    }

    setStatus('loading');
    try {
      const res = await fetch('/api/newsletter/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Subscription failed');
      setStatus('success');
      setMessage('Thank you for subscribing! We share quiet notes and new releases.');
      setEmail('');
    } catch (err: any) {
      setStatus('error');
      setMessage(err.message || 'Something went wrong. Please try again.');
    }
  };

  return (
    <footer className="border-t border-[var(--hairline)] bg-[var(--daylight)] py-14 mt-20 w-full">
      <div className="w-full px-4 sm:px-6 lg:px-8">
        {/* Newsletter Section */}
        <div id="newsletter" className="mb-14 p-8 sm:p-12 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-subtle text-center">
          <div className="max-w-4xl mx-auto flex flex-col items-center">
            <span className="text-[11px] font-semibold text-[var(--evergreen)] uppercase tracking-wider font-mono inline-block">
              The Fairo Letter
            </span>
            <h3 className="font-display font-bold text-2xl sm:text-3xl text-[var(--ink)] mt-2 mb-2.5 text-center md:whitespace-nowrap">
              Essays on craftsmanship, systems, and curated tools.
            </h3>
            <p className="text-sm text-[var(--slate)] leading-relaxed mb-6 max-w-3xl text-center md:whitespace-nowrap">
              Occasional dispatches when an essay or digital resource is ready. No noise, no sponsored posts, unsubscribe anytime.
            </p>

            {status === 'success' ? (
              <div className="p-3 bg-[var(--mint)] border border-[var(--evergreen)]/20 text-xs font-semibold text-[var(--success)] rounded-control font-mono max-w-md w-full text-center">
                ✓ {message}
              </div>
            ) : (
              <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row gap-3 w-full max-w-md justify-center">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="reader@domain.com"
                  required
                  className="flex-1 px-4 py-2.5 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] focus:border-[var(--evergreen)] text-[var(--ink)] transition-colors"
                />
                <button
                  type="submit"
                  disabled={status === 'loading'}
                  className="btn-evergreen px-6 py-2.5 text-sm font-semibold whitespace-nowrap"
                >
                  {status === 'loading' ? 'Joining...' : 'Subscribe'}
                </button>
              </form>
            )}
            {status === 'error' && (
              <p className="text-xs text-[var(--danger)] font-medium mt-2 text-center">{message}</p>
            )}
          </div>
        </div>

        {/* 4 Column Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Col 1: Brand */}
          <div className="md:col-span-2 space-y-3">
            <Link href="/" className="inline-block" aria-label="Fairo Home">
              <Logo variant="full" className="h-7" />
            </Link>
            <p className="text-sm text-[var(--slate)] max-w-sm leading-relaxed">
              Notes on making things, and the things I make. A calm reading journal and tactile digital library built with light-theme design principles.
            </p>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[var(--ink)] mb-3">
              Explore
            </h4>
            <ul className="space-y-2 text-sm text-[var(--slate)]">
              <li>
                <Link href="/" className="hover:text-[var(--evergreen)] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/updates" className="hover:text-[var(--evergreen)] transition-colors">
                  Updates (Journal)
                </Link>
              </li>
              <li>
                <Link href="/stuff" className="hover:text-[var(--evergreen)] transition-colors">
                  Stuff (Shelf)
                </Link>
              </li>
              <li>
                <Link href="/courses" className="hover:text-[var(--evergreen)] transition-colors">
                  Courses & Sprints
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[var(--evergreen)] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--evergreen)] transition-colors">
                  Contact
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Feeds & Admin */}
          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[var(--ink)] mb-3">
              Feeds & System
            </h4>
            <ul className="space-y-2 text-sm text-[var(--slate)]">
              <li>
                <Link href="/search" className="hover:text-[var(--evergreen)] transition-colors">
                  Search Directory
                </Link>
              </li>
              <li>
                <a href="/feed.xml" target="_blank" rel="noreferrer" className="hover:text-[var(--evergreen)] transition-colors">
                  RSS Feed (/feed.xml)
                </a>
              </li>
              <li>
                <Link href="/admin/login" className="hover:text-[var(--evergreen)] transition-colors">
                  CMS Administration
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-[var(--hairline)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--slate)]">
          <p>© {new Date().getFullYear()} Fairo. All rights reserved. Pure light-theme design.</p>
          <p className="font-mono text-[11px]">Crafted with Next.js, TypeScript & SQLite</p>
        </div>
      </div>
    </footer>
  );
}
