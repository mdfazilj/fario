'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Menu, X, Search, User, LogOut, LayoutDashboard, ChevronDown } from 'lucide-react';
import Logo from '@/components/ui/Logo';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
}

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [scrolled, setScrolled] = useState(false);
  const [readingProgress, setReadingProgress] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [user, setUser] = useState<AuthUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  // Sync session on mount and when pathname changes
  useEffect(() => {
    let isMounted = true;
    async function checkAuth() {
      try {
        const res = await fetch('/api/auth/me');
        if (res.ok) {
          const data = await res.json();
          if (isMounted) setUser(data.user);
        } else {
          if (isMounted) setUser(null);
        }
      } catch (err) {
        if (isMounted) setUser(null);
      } finally {
        if (isMounted) setAuthLoaded(true);
      }
    }
    checkAuth();
    return () => {
      isMounted = false;
    };
  }, [pathname]);

  // Handle scroll progress
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 15);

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

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [pathname]);

  // Close menus on route change
  useEffect(() => {
    setMobileMenuOpen(false);
    setUserMenuOpen(false);
  }, [pathname]);

  // Handle Escape key and click-outside for user dropdown
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
        setUserMenuOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      setUser(null);
      setUserMenuOpen(false);
      setMobileMenuOpen(false);
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const isPostPage = pathname.startsWith('/updates/') && pathname !== '/updates';

  const navLinks = [
    { label: 'Home', href: '/' },
    { label: 'Updates', href: '/updates' },
    { label: 'Stuff', href: '/stuff' },
    { label: 'Courses', href: '/courses' },
    { label: 'About', href: '/about' },
    { label: 'Contact', href: '/contact' },
  ];

  const userInitials = user?.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : user?.email.slice(0, 2).toUpperCase() || 'U';

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-300 ${
        scrolled
          ? 'bg-[var(--daylight)]/95 backdrop-blur-md border-b border-[var(--hairline)] shadow-xs'
          : 'bg-[var(--daylight)] border-b border-transparent'
      }`}
    >
      {/* Reading Progress Line for long-form essays */}
      {isPostPage && (
        <div className="w-full h-[2.5px] bg-[var(--hairline-subtle)]" aria-hidden="true">
          <div
            className="h-full bg-[var(--evergreen)] transition-all duration-100 ease-out"
            style={{ width: `${readingProgress}%` }}
          />
        </div>
      )}

      <div className="w-full px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        {/* Brand / Logo mark with new HD Transparent Logo */}
        <Link
          href="/"
          className="flex items-center group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--evergreen)] rounded-md py-1"
          aria-label="Fairo Home"
        >
          <Logo variant="full" className="h-8 sm:h-9 transition-opacity group-hover:opacity-90" priority />
        </Link>

        {/* Desktop Navigation Links */}
        <nav className="hidden md:flex items-center gap-7" aria-label="Main Navigation">
          {navLinks.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={`relative py-1 text-sm transition-colors ${
                  isActive
                    ? 'text-[var(--ink)] font-bold'
                    : 'text-[var(--slate)] hover:text-[var(--ink)] font-medium'
                }`}
              >
                <span>{link.label}</span>
                {isActive && (
                  <span
                    className="absolute -bottom-1 left-0 right-0 h-[2px] bg-[var(--evergreen)] rounded-full"
                    aria-hidden="true"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Action Area: Search & Dynamic Auth State */}
        <div className="hidden md:flex items-center gap-3">
          <Link
            href="/search"
            aria-label="Search articles and resources"
            className="p-2 text-[var(--slate)] hover:text-[var(--ink)] hover:bg-[var(--paper-warm)] rounded-control transition-colors"
            title="Search"
          >
            <Search className="w-4 h-4" />
          </Link>

          {authLoaded ? (
            user ? (
              /* Signed In State: Compact Avatar & Dropdown */
              <div className="relative" ref={userMenuRef}>
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 p-1 pl-1.5 pr-2 rounded-full border border-[var(--hairline)] hover:border-[var(--evergreen)]/40 hover:bg-[var(--paper)] transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--evergreen)]"
                  aria-expanded={userMenuOpen}
                  aria-haspopup="true"
                  aria-label="User account menu"
                >
                  <div className="w-7 h-7 rounded-full bg-[var(--mint)] border border-[var(--evergreen)]/20 text-[var(--evergreen)] flex items-center justify-center font-display font-bold text-xs">
                    {userInitials}
                  </div>
                  <span className="text-xs font-semibold text-[var(--ink)] max-w-[100px] truncate">
                    {user.name || user.email}
                  </span>
                  <ChevronDown className={`w-3.5 h-3.5 text-[var(--slate)] transition-transform duration-150 ${userMenuOpen ? 'rotate-180' : ''}`} />
                </button>

                {userMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-[var(--paper)] border border-[var(--hairline)] rounded-panel shadow-card py-2 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
                    <div className="px-4 py-2 border-b border-[var(--hairline)]">
                      <p className="text-xs font-bold text-[var(--ink)] truncate">{user.name}</p>
                      <p className="text-[11px] text-[var(--slate)] font-mono truncate">{user.email}</p>
                      <span className={`inline-block mt-1 text-[9px] font-mono font-bold uppercase px-1.5 py-0.2 rounded ${
                        user.role === 'admin'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-[var(--mint)] text-[var(--evergreen)]'
                      }`}>
                        {user.role}
                      </span>
                    </div>

                    <div className="py-1">
                      <Link
                        href="/account"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-xs text-[var(--ink)] hover:bg-[var(--daylight)] font-medium transition-colors"
                      >
                        <User className="w-3.5 h-3.5 text-[var(--slate)]" />
                        <span>Account & Profile</span>
                      </Link>

                      {user.role === 'admin' && (
                        <Link
                          href="/admin/dashboard"
                          onClick={() => setUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs text-[var(--evergreen)] hover:bg-[var(--daylight)] font-semibold transition-colors"
                        >
                          <LayoutDashboard className="w-3.5 h-3.5" />
                          <span>Admin Dashboard</span>
                        </Link>
                      )}
                    </div>

                    <div className="pt-1 border-t border-[var(--hairline)]">
                      <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2 text-xs text-[var(--danger)] hover:bg-red-50 font-medium transition-colors text-left"
                      >
                        <LogOut className="w-3.5 h-3.5" />
                        <span>Sign Out</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* Signed Out State: Log in & Sign up */
              <div className="flex items-center gap-2">
                <Link
                  href="/login"
                  className="text-xs font-semibold text-[var(--slate)] hover:text-[var(--ink)] px-2.5 py-1.5 transition-colors"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  className="btn-evergreen text-xs font-semibold py-1.5 px-3.5 shadow-xs"
                >
                  Sign up
                </Link>
              </div>
            )
          ) : (
            <div className="w-16 h-8" />
          )}
        </div>

        {/* Mobile menu toggle */}
        <div className="flex md:hidden items-center gap-2">
          <Link
            href="/search"
            aria-label="Search"
            className="p-2 text-[var(--slate)] hover:text-[var(--ink)]"
          >
            <Search className="w-5 h-5" />
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 text-[var(--ink)] rounded-md hover:bg-[var(--paper-warm)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--evergreen)]"
            aria-label={mobileMenuOpen ? 'Close Menu' : 'Open Menu'}
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && (
        <div
          className="md:hidden border-b border-[var(--hairline)] bg-[var(--paper)] px-5 py-6 space-y-3 shadow-card animate-in fade-in slide-in-from-top-2 duration-200"
          role="dialog"
          aria-modal="true"
        >
          {navLinks.map((link) => {
            const isActive =
              link.href === '/'
                ? pathname === '/'
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`block py-2.5 px-3 text-sm font-bold rounded-control transition-colors ${
                  isActive
                    ? 'bg-[var(--mint)] text-[var(--evergreen)]'
                    : 'text-[var(--ink)] hover:bg-[var(--daylight)]'
                }`}
              >
                {link.label}
              </Link>
            );
          })}

          {/* Mobile Auth Actions */}
          <div className="pt-4 border-t border-[var(--hairline)] space-y-3">
            {user ? (
              <div className="space-y-3">
                <div className="p-3 bg-[var(--daylight)] rounded-control flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-[var(--mint)] border border-[var(--evergreen)]/20 text-[var(--evergreen)] flex items-center justify-center font-display font-bold text-xs shrink-0">
                    {userInitials}
                  </div>
                  <div className="overflow-hidden">
                    <p className="text-xs font-bold text-[var(--ink)] truncate">{user.name}</p>
                    <p className="text-[11px] text-[var(--slate)] font-mono truncate">{user.email}</p>
                  </div>
                </div>

                <Link
                  href="/account"
                  onClick={() => setMobileMenuOpen(false)}
                  className="block w-full py-2 px-3 text-sm font-semibold text-[var(--ink)] bg-[var(--paper-warm)] rounded-control text-center border border-[var(--hairline)]"
                >
                  My Account & Settings
                </Link>

                {user.role === 'admin' && (
                  <Link
                    href="/admin/dashboard"
                    onClick={() => setMobileMenuOpen(false)}
                    className="block w-full py-2 px-3 text-sm font-semibold text-[var(--evergreen)] bg-[var(--mint)] rounded-control text-center border border-[var(--evergreen)]/20"
                  >
                    Admin Dashboard
                  </Link>
                )}

                <button
                  onClick={handleLogout}
                  className="block w-full py-2 px-3 text-sm font-semibold text-[var(--danger)] hover:bg-red-50 rounded-control text-center border border-[var(--danger)]/30"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-3">
                <Link
                  href="/login"
                  onClick={() => setMobileMenuOpen(false)}
                  className="py-2.5 px-3 text-center text-xs font-bold text-[var(--ink)] bg-[var(--daylight)] border border-[var(--hairline)] rounded-control hover:bg-[var(--paper-warm)]"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setMobileMenuOpen(false)}
                  className="btn-evergreen py-2.5 px-3 text-center text-xs font-bold"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
