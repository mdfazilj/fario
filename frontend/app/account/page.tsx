'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User as UserIcon,
  Mail,
  Lock,
  Eye,
  EyeOff,
  LogOut,
  Shield,
  Calendar,
  CheckCircle2,
  AlertCircle,
  LayoutDashboard,
  Save,
  KeyRound,
} from 'lucide-react';

interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  createdAt?: string;
}

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  // Profile Edit State
  const [name, setName] = useState('');
  const [profileStatus, setProfileStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [profileMessage, setProfileMessage] = useState('');

  // Password Change State
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordStatus, setPasswordStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const [passwordMessage, setPasswordMessage] = useState('');

  // Logout State
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    async function loadUser() {
      try {
        const res = await fetch('/api/auth/me');
        if (!res.ok) {
          router.push('/login?next=/account');
          return;
        }
        const data = await res.json();
        setUser(data.user);
        setName(data.user.name || '');
      } catch (err) {
        router.push('/login?next=/account');
      } finally {
        setLoading(false);
      }
    }
    loadUser();
  }, [router]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileMessage('');

    const trimmed = name.trim();
    if (trimmed.length < 2) {
      setProfileStatus('error');
      setProfileMessage('Full name must be at least 2 characters long.');
      return;
    }
    if (trimmed.length > 100) {
      setProfileStatus('error');
      setProfileMessage('Full name must not exceed 100 characters.');
      return;
    }
    if (/[\u0000-\u001F\u007F-\u009F]/.test(trimmed)) {
      setProfileStatus('error');
      setProfileMessage('Full name contains invalid control characters.');
      return;
    }
    if (/[<>{}]/.test(trimmed)) {
      setProfileStatus('error');
      setProfileMessage('Full name contains invalid characters.');
      return;
    }

    setProfileStatus('loading');

    try {
      const res = await fetch('/api/auth/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to update profile.');
      }

      setUser(data.user);
      setName(data.user.name);
      setProfileStatus('success');
      setProfileMessage('Your profile name has been updated.');
      setTimeout(() => setProfileStatus('idle'), 4000);
    } catch (err: any) {
      setProfileStatus('error');
      setProfileMessage(err.message || 'Something went wrong.');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordMessage('');

    if (!currentPassword) {
      setPasswordStatus('error');
      setPasswordMessage('Please enter your current password.');
      return;
    }

    if (newPassword.length < 8) {
      setPasswordStatus('error');
      setPasswordMessage('New password must be at least 8 characters long.');
      return;
    }

    if (!/[A-Za-z]/.test(newPassword) || !/[0-9]/.test(newPassword)) {
      setPasswordStatus('error');
      setPasswordMessage('New password must contain at least one letter and one number.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordStatus('error');
      setPasswordMessage('New passwords do not match.');
      return;
    }

    if (newPassword === currentPassword) {
      setPasswordStatus('error');
      setPasswordMessage('New password must be different from current password.');
      return;
    }

    setPasswordStatus('loading');

    try {
      const res = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ currentPassword, newPassword, confirmPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || 'Failed to change password.');
      }

      setPasswordStatus('success');
      setPasswordMessage('Your password has been changed successfully.');
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordStatus('idle'), 4000);
    } catch (err: any) {
      setPasswordStatus('error');
      setPasswordMessage(err.message || 'Failed to update password.');
    }
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      setLoggingOut(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center bg-[var(--daylight)]">
        <div className="text-center space-y-3">
          <div className="w-8 h-8 border-2 border-[var(--evergreen)] border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs font-mono uppercase tracking-wider text-[var(--slate)]">
            Loading your account...
          </p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const initials = user.name
    ? user.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2)
    : user.email.slice(0, 2).toUpperCase();

  const formattedDate = user.createdAt
    ? new Date(user.createdAt).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      })
    : 'Active Member';

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 space-y-8 bg-[var(--daylight)]">
      {/* Top Banner / Account Header */}
      <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 sm:p-8 shadow-card flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-[var(--mint)] border-2 border-[var(--evergreen)]/20 text-[var(--evergreen)] flex items-center justify-center font-display font-extrabold text-xl shadow-xs shrink-0">
            {initials}
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-display font-extrabold text-[var(--ink)]">
                {user.name}
              </h1>
              <span className={`text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded-full border ${
                user.role === 'admin'
                  ? 'bg-amber-50 text-amber-800 border-amber-300'
                  : 'bg-[var(--mint)] text-[var(--evergreen)] border-[var(--evergreen)]/30'
              }`}>
                {user.role}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-[var(--slate)] font-mono">{user.email}</p>
            <div className="flex items-center gap-1.5 text-[11px] text-[var(--slate)] pt-0.5">
              <Calendar className="w-3.5 h-3.5 text-[var(--slate)]" />
              <span>Joined {formattedDate}</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 w-full sm:w-auto">
          {user.role === 'admin' && (
            <Link
              href="/admin/dashboard"
              className="btn-outline-hover-green flex-1 sm:flex-initial text-xs font-semibold py-2 px-3.5 rounded-control inline-flex items-center justify-center gap-1.5"
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              <span>CMS Admin</span>
            </Link>
          )}
          <button
            onClick={handleLogout}
            disabled={loggingOut}
            className="flex-1 sm:flex-initial text-xs font-semibold py-2 px-3.5 text-[var(--danger)] hover:bg-red-50 border border-[var(--danger)]/30 rounded-control transition-colors inline-flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{loggingOut ? 'Signing out...' : 'Sign Out'}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Profile Information Card */}
        <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 sm:p-8 shadow-card space-y-6">
          <div className="border-b border-[var(--hairline)] pb-4 space-y-1">
            <div className="flex items-center gap-2 text-[var(--evergreen)]">
              <UserIcon className="w-4 h-4" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
                Profile Details
              </h2>
            </div>
            <p className="text-xs text-[var(--slate)]">
              Manage your personal display name across the platform.
            </p>
          </div>

          {profileStatus === 'success' && (
            <div className="p-3 bg-[var(--mint)] border border-[var(--evergreen)]/30 rounded-control flex items-center gap-2 text-xs text-[var(--evergreen)]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <p className="font-semibold">{profileMessage}</p>
            </div>
          )}

          {profileStatus === 'error' && (
            <div className="p-3 bg-red-50 border border-[var(--danger)]/30 rounded-control flex items-start gap-2 text-xs text-[var(--danger)]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="font-medium">{profileMessage}</p>
            </div>
          )}

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="profileName"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
              >
                Full Name
              </label>
              <input
                id="profileName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                disabled={profileStatus === 'loading'}
                className="w-full px-4 py-2.5 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] focus:border-[var(--evergreen)] text-[var(--ink)] transition-colors"
              />
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="accountEmail"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--slate)] font-mono"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-[var(--slate)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  id="accountEmail"
                  type="email"
                  value={user.email}
                  disabled
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-gray-100/70 border border-[var(--hairline)] rounded-control text-[var(--slate)] cursor-not-allowed select-none"
                />
              </div>
              <p className="text-[11px] text-[var(--slate)]">
                Email addresses cannot be changed directly. Contact support if needed.
              </p>
            </div>

            <button
              type="submit"
              disabled={profileStatus === 'loading' || name.trim() === user.name}
              className="btn-evergreen text-xs font-semibold py-2.5 px-4 rounded-control inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{profileStatus === 'loading' ? 'Saving changes...' : 'Save Profile'}</span>
            </button>
          </form>
        </div>

        {/* Change Password Card */}
        <div className="bg-[var(--paper)] border border-[var(--hairline)] rounded-panel p-6 sm:p-8 shadow-card space-y-6">
          <div className="border-b border-[var(--hairline)] pb-4 space-y-1">
            <div className="flex items-center gap-2 text-[var(--evergreen)]">
              <KeyRound className="w-4 h-4" />
              <h2 className="text-xs font-mono font-bold uppercase tracking-wider">
                Security & Password
              </h2>
            </div>
            <p className="text-xs text-[var(--slate)]">
              Update your account password with a secure new passphrase.
            </p>
          </div>

          {passwordStatus === 'success' && (
            <div className="p-3 bg-[var(--mint)] border border-[var(--evergreen)]/30 rounded-control flex items-center gap-2 text-xs text-[var(--evergreen)]">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <p className="font-semibold">{passwordMessage}</p>
            </div>
          )}

          {passwordStatus === 'error' && (
            <div className="p-3 bg-red-50 border border-[var(--danger)]/30 rounded-control flex items-start gap-2 text-xs text-[var(--danger)]">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <p className="font-medium">{passwordMessage}</p>
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-1.5">
              <label
                htmlFor="currentPassword"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
              >
                Current Password
              </label>
              <div className="relative">
                <input
                  id="currentPassword"
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  required
                  autoComplete="current-password"
                  disabled={passwordStatus === 'loading'}
                  className="w-full px-4 pr-10 py-2.5 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] focus:border-[var(--evergreen)] text-[var(--ink)] transition-colors placeholder:text-[var(--slate)]/60"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  tabIndex={-1}
                  aria-label={showCurrent ? 'Hide password' : 'Show password'}
                  className="p-1.5 text-[var(--slate)] hover:text-[var(--ink)] absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors"
                >
                  {showCurrent ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="newPassword"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
              >
                New Password
              </label>
              <div className="relative">
                <input
                  id="newPassword"
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  required
                  autoComplete="new-password"
                  disabled={passwordStatus === 'loading'}
                  className="w-full px-4 pr-10 py-2.5 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] focus:border-[var(--evergreen)] text-[var(--ink)] transition-colors placeholder:text-[var(--slate)]/60"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  tabIndex={-1}
                  aria-label={showNew ? 'Hide password' : 'Show password'}
                  className="p-1.5 text-[var(--slate)] hover:text-[var(--ink)] absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors"
                >
                  {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              <p className="text-[11px] text-[var(--slate)]">Requires 8+ characters, letter and number.</p>
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="confirmAccountPassword"
                className="block text-xs font-semibold uppercase tracking-wider text-[var(--ink)] font-mono"
              >
                Confirm New Password
              </label>
              <div className="relative">
                <input
                  id="confirmAccountPassword"
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  required
                  autoComplete="new-password"
                  disabled={passwordStatus === 'loading'}
                  className="w-full px-4 pr-10 py-2.5 text-sm bg-[var(--daylight)] border border-[var(--hairline)] rounded-control focus:outline-none focus:ring-1 focus:ring-[var(--evergreen)] focus:border-[var(--evergreen)] text-[var(--ink)] transition-colors placeholder:text-[var(--slate)]/60"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  tabIndex={-1}
                  aria-label={showConfirm ? 'Hide password' : 'Show password'}
                  className="p-1.5 text-[var(--slate)] hover:text-[var(--ink)] absolute right-2.5 top-1/2 -translate-y-1/2 transition-colors"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={passwordStatus === 'loading'}
              className="btn-evergreen text-xs font-semibold py-2.5 px-4 rounded-control inline-flex items-center gap-2 disabled:opacity-50"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>{passwordStatus === 'loading' ? 'Updating password...' : 'Update Password'}</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
