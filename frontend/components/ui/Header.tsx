'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X, Search } from 'lucide-react';

export default function Header() {
  const pathname = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);

      // Calculate reading progress for article/post pages
      if (pathname.startsWith('/updates/') && pathname !== '/updates') {
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        if (totalHeight > 0) {
          const currentProgress = (window.scrollY / totalHeight) * 100;
          setReadingProgress(Math.min(100, Math.max(0, currentProgress)));
        }
      } else {
        setReadingProgress(0);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  const isPostPage = pathname.startsWith('/updates/') && pathname !== '/updates';

  return (
    <header
      className={`sticky top-0 z-50 transition-colors duration-200 bg-[var(--daylight)] ${scrolled ? 'border-b border-[var(--hairline)] bg-[var(--daylight)]/90 backdrop-blur-md' : ''
        }`}
    >
      {/* Reading Progress Line */}
      {isPostPage && (
        <div className="w-full h-1 bg-[var(--hairline)]">
          <div
            className="h-full bg-[var(--lagoon)] transition-all duration-150"
            style={{ width: `${readingProgress}%` }}
          />
        </div>
      )}

      <div className="max-w-container mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand / Logo mark with three spines */}
        <Link href="/" className="flex items-center gap-2 group">
          <div className="flex items-center gap-[3px] h-5">
            <span className="w-1.5 h-5 bg-[#0F7C8A] rounded-xs group-hover:-translate-y-0.5 transition-transform" />
            <span className="w-1.5 h-5 bg-[#F6B82E] rounded-xs group-hover:-translate-y-1 transition-transform delay-75" />
            <span className="w-1.5 h-5 bg-[#EE6C57] rounded-xs group-hover:-translate-y-0.5 transition-transform delay-150" />
          </div>
          <span className="font-display font-bold text-lg text-[var(--ink)] tracking-tight">
            Fairo
          </span>
        </Link>

        {/* Desktop Nav links */}
        <nav className="hidden md:flex items-center gap-8">
          <Link
            href="/"
            className={`text-sm font-medium transition-colors ${pathname === '/' ? 'text-[var(--lagoon)] font-semibold' : 'text-[var(--ink)] hover:text-[var(--lagoon)]'
              }`}
          >
            Home
          </Link>
          <Link
            href="/updates"
            className={`text-sm font-medium transition-colors ${pathname.startsWith('/updates') ? 'text-[var(--lagoon)] font-semibold' : 'text-[var(--ink)] hover:text-[var(--lagoon)]'
              }`}
          >
            Updates
          </Link>
          <Link
            href="/stuff"
            className={`text-sm font-medium transition-colors ${pathname.startsWith('/stuff') ? 'text-[var(--lagoon)] font-semibold' : 'text-[var(--ink)] hover:text-[var(--lagoon)]'
              }`}
          >
            Stuff
          </Link>
          <Link
            href="/about"
            className={`text-sm font-medium transition-colors ${pathname === '/about' ? 'text-[var(--lagoon)] font-semibold' : 'text-[var(--ink)] hover:text-[var(--lagoon)]'
              }`}
          >
            About
          </Link>
          <Link
            href="/contact"
            className={`text-sm font-medium transition-colors ${pathname === '/contact' ? 'text-[var(--lagoon)] font-semibold' : 'text-[var(--ink)] hover:text-[var(--lagoon)]'
              }`}
          >
            Contact
          </Link>
        </nav>

        {/* Action button & Search */}
        <div className="hidden md:flex items-center gap-4">
          <Link
            href="/search"
            aria-label="Search"
            className="p-2 text-[var(--slate)] hover:text-[var(--ink)] transition-colors rounded-full hover:bg-black/5"
          >
            <Search className="w-4 h-4" />
          </Link>
          <a
            href="#newsletter"
            className="inline-flex items-center px-4 py-2 text-xs font-bold text-white bg-[var(--lagoon)] rounded-control hover:opacity-95 transition-opacity"
          >
            Subscribe
          </a>
        </div>

        {/* Mobile menu toggle */}
        <div className="flex md:hidden items-center gap-3">
          <Link href="/search" className="p-2 text-[var(--slate)]">
            <Search className="w-5 h-5" />
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[var(--ink)] focus:outline-none"
            aria-label="Toggle Menu"
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-[var(--hairline)] bg-[var(--paper)] px-4 py-6 space-y-4 shadow-lg">
          <Link
            href="/"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-base font-semibold text-[var(--ink)]"
          >
            Home
          </Link>
          <Link
            href="/updates"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-base font-semibold text-[var(--ink)]"
          >
            Updates
          </Link>
          <Link
            href="/stuff"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-base font-semibold text-[var(--ink)]"
          >
            Stuff
          </Link>
          <Link
            href="/about"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-base font-semibold text-[var(--ink)]"
          >
            About
          </Link>
          <Link
            href="/contact"
            onClick={() => setMobileMenuOpen(false)}
            className="block text-base font-semibold text-[var(--ink)]"
          >
            Contact
          </Link>
          <div className="pt-2">
            <a
              href="#newsletter"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full text-center py-2.5 text-sm font-bold text-white bg-[var(--lagoon)] rounded-control"
            >
              Subscribe
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
