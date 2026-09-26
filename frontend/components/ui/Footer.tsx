import React from 'react';
import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="border-t border-[var(--hairline)] bg-[var(--daylight)] py-12 mt-20">
      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-12">
          {/* Col 1: Site Brand */}
          <div className="md:col-span-2 space-y-3">
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-[3px] h-4">
                <span className="w-1 h-4 bg-[#0F7C8A] rounded-xs" />
                <span className="w-1 h-4 bg-[#F6B82E] rounded-xs" />
                <span className="w-1 h-4 bg-[#EE6C57] rounded-xs" />
              </div>
              <span className="font-display font-bold text-base text-[var(--ink)]">
                Fairo
              </span>
            </div>
            <p className="text-sm text-[var(--slate)] max-w-sm leading-relaxed">
              A personal studio with a journal for calm reading and a tactile shelf of digital products. Built with light-theme design principles.
            </p>
          </div>

          {/* Col 2: Navigation */}
          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[var(--ink)] mb-3">
              Explore
            </h4>
            <ul className="space-y-2 text-sm text-[var(--slate)]">
              <li>
                <Link href="/" className="hover:text-[var(--lagoon)] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/updates" className="hover:text-[var(--lagoon)] transition-colors">
                  Updates
                </Link>
              </li>
              <li>
                <Link href="/stuff" className="hover:text-[var(--lagoon)] transition-colors">
                  Stuff
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[var(--lagoon)] transition-colors">
                  About Us
                </Link>
              </li>
              <li>
                <Link href="/contact" className="hover:text-[var(--lagoon)] transition-colors">
                  Contact & Feedback
                </Link>
              </li>
            </ul>
          </div>

          {/* Col 3: Owner & Feeds */}
          <div>
            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-[var(--ink)] mb-3">
              Admin & Feeds
            </h4>
            <ul className="space-y-2 text-sm text-[var(--slate)]">
              <li>
                <Link href="/admin/login" className="hover:text-[var(--lagoon)] transition-colors">
                  CMS Admin Access
                </Link>
              </li>
              <li>
                <a href="/feed.xml" target="_blank" rel="noreferrer" className="hover:text-[var(--lagoon)] transition-colors">
                  RSS Feed (/feed.xml)
                </a>
              </li>
              <li>
                <a href="/sitemap.xml" target="_blank" rel="noreferrer" className="hover:text-[var(--lagoon)] transition-colors">
                  Sitemap XML
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="pt-8 border-t border-[var(--hairline)] flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--slate)]">
          <p>© {new Date().getFullYear()} Fairo. All rights reserved. No payments collected in this release.</p>
          <p className="font-code">v2.0 Specification Compliant</p>
        </div>
      </div>
    </footer>
  );
}
