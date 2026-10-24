'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import Logo from '@/components/ui/Logo';
import {
  LayoutDashboard,
  FileText,
  ShoppingBag,
  Image as ImageIcon,
  MessageSquare,
  Users,
  Settings,
  LogOut,
  ExternalLink,
  GraduationCap,
  Compass,
} from 'lucide-react';

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  // Route protection: ensure user is logged in as admin
  useEffect(() => {
    if (pathname === '/admin/login') return;

    let isMounted = true;
    async function verifyAdmin() {
      try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) {
          router.replace('/admin/login');
          return;
        }
        const data = await res.json();
        if (!data.user || data.user.role !== 'admin') {
          router.replace('/admin/login');
        }
      } catch (err) {
        if (isMounted) router.replace('/admin/login');
      }
    }
    verifyAdmin();
    return () => {
      isMounted = false;
    };
  }, [pathname, router]);

  // Do not wrap login page in admin navigation sidebar
  if (pathname === '/admin/login') {
    return <>{children}</>;
  }

  const handleLogout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/admin/login';
  };

  const navItems = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: LayoutDashboard },
    { name: 'Posts', href: '/admin/posts', icon: FileText },
    { name: 'Products', href: '/admin/products', icon: ShoppingBag },
    { name: 'Courses', href: '/admin/courses', icon: GraduationCap },
    { name: 'Roadmaps', href: '/admin/roadmaps', icon: Compass },
    { name: 'Media', href: '/admin/media', icon: ImageIcon },
    { name: 'Comments', href: '/admin/comments', icon: MessageSquare },
    { name: 'Audience', href: '/admin/audience', icon: Users },
    { name: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  return (
    <div className="min-h-screen flex bg-[var(--daylight)]">
      {/* 1. White Sidebar with Lagoon active indicator */}
      <aside className="w-64 border-r border-[var(--hairline)] bg-[var(--paper)] flex flex-col justify-between p-4 shrink-0">
        <div className="space-y-6">
          {/* Logo Brand */}
          <Link href="/admin/dashboard" className="flex items-center justify-between px-3 py-2 border-b border-[var(--hairline)] pb-4 group" aria-label="Admin Dashboard">
            <Logo variant="full" className="h-6 transition-opacity group-hover:opacity-90" />
            <span className="text-[10px] uppercase font-mono text-[var(--slate)] font-semibold px-1.5 py-0.5 bg-[var(--daylight)] rounded border border-[var(--hairline)]">
              CMS
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const isActive = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-control text-sm font-semibold transition-colors relative ${
                    isActive
                      ? 'bg-[var(--mint)] text-[var(--lagoon)]'
                      : 'text-[var(--ink)] hover:bg-black/5'
                  }`}
                >
                  {/* Active Lagoon bar indicator */}
                  {isActive && (
                    <span className="absolute left-0 top-1 bottom-1 w-1 bg-[var(--lagoon)] rounded-r" />
                  )}
                  <Icon className={`w-4 h-4 ${isActive ? 'text-[var(--lagoon)]' : 'text-[var(--slate)]'}`} />
                  <span>{item.name}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* User profile & external links */}
        <div className="space-y-3 pt-4 border-t border-[var(--hairline)]">
          <Link
            href="/"
            target="_blank"
            className="flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[var(--slate)] hover:text-[var(--ink)]"
          >
            <ExternalLink className="w-3.5 h-3.5" />
            View Live Site
          </Link>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs font-semibold text-[var(--danger)] hover:bg-red-50 rounded-control"
          >
            <LogOut className="w-3.5 h-3.5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* 2. Main CMS Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar with quick search */}
        <header className="h-16 border-b border-[var(--hairline)] bg-[var(--paper)] px-8 flex items-center justify-between">
          <div className="flex items-center gap-4 w-96">
            <input
              type="text"
              placeholder="Search posts, products, media... (Ctrl K)"
              className="w-full px-3 py-1.5 text-xs bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--lagoon)]"
            />
          </div>
          <div className="flex items-center gap-3">
            <span className="w-8 h-8 rounded-full bg-[var(--lagoon)] text-white text-xs font-bold flex items-center justify-center">
              A
            </span>
            <span className="text-xs font-bold text-[var(--ink)]">Admin (Owner)</span>
          </div>
        </header>

        <main className="flex-1 p-8 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
