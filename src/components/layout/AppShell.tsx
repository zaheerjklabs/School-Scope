'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  BarChart3,
  Bell,
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ClipboardEdit,
  Command,
  Database,
  FileDown,
  GitCompare,
  Layers,
  LayoutDashboard,
  Menu,
  Moon,
  School,
  Search,
  Shield,
  Sun,
  X,
} from 'lucide-react';
import { CommandPalette } from '@/components/ui/CommandPalette';
import { DEMO_ACCOUNTS } from '@/lib/auth';
import { useSchoolScope } from '@/context/SchoolScopeContext';
import type { UserRole } from '@/types/survey';

const NAV_GROUPS = [
  {
    heading: 'Research Overview',
    items: [
      { href: '/', label: 'Dashboard', icon: LayoutDashboard },
      { href: '/schools', label: 'School Directory', icon: Building2 },
    ],
  },
  {
    heading: 'Facility Analytics',
    items: [
      { href: '/subjects', label: 'Subject Analytics', icon: BookOpen },
      { href: '/schemes', label: 'Scheme Analytics', icon: Layers },
      { href: '/compare', label: 'School Comparison', icon: GitCompare },
    ],
  },
  {
    heading: 'Field Operations',
    items: [
      { href: '/survey', label: 'Field Survey Entry', icon: ClipboardEdit },
      { href: '/reports', label: 'Reports & Export', icon: FileDown },
    ],
  },
];

const MOBILE_NAV_ITEMS = NAV_GROUPS.flatMap((g) => g.items);

const BREADCRUMB_MAP: Record<string, string> = {
  '/': 'Overview Dashboard',
  '/schools': 'School Directory',
  '/subjects': 'Subject Difficulty Analytics',
  '/schemes': 'Government Scheme & Facility Analytics',
  '/compare': 'School Comparison',
  '/survey': 'Field Survey Data Entry',
  '/reports': 'Reports & Export',
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    schools,
    auditLogs,
    globalSearch,
    setGlobalSearch,
    session,
    loginDemoUser,
    switchDemoRole,
    darkMode,
    toggleDarkMode,
    toasts,
    dismissToast,
  } = useSchoolScope();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const [showRefCreds, setShowRefCreds] = useState(false);
  const [loginEmail, setLoginEmail] = useState('admin@schoolscope.local');
  const [loginPassword, setLoginPassword] = useState('admin123');
  const [loginError, setLoginError] = useState<string | null>(null);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pendingCount = schools.filter(
    (s) => s.verificationStatus === 'Pending Verification'
  ).length;
  const baselineCount = schools.filter(
    (s) => s.verificationStatus === 'Sample Dataset — Not Field Verified'
  ).length;
  const verifiedCount = schools.filter(
    (s) => s.verificationStatus === 'Verified'
  ).length;
  const verifiedPct =
    schools.length > 0 ? Math.round((verifiedCount / schools.length) * 100) : 0;

  const currentBreadcrumb = pathname.startsWith('/schools/')
    ? 'School Profile'
    : BREADCRUMB_MAP[pathname] ?? 'Dashboard';

  const initials = session.name
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const handleGlobalSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pathname !== '/schools') {
      router.push('/schools');
    }
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = loginDemoUser(loginEmail, loginPassword);
    if (!res.ok) {
      setLoginError(res.error ?? 'Sign in failed');
    } else {
      setLoginError(null);
      setProfileOpen(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50/80 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
      {/* Desktop Collapsible Sidebar */}
      <aside
        className={`hidden flex-col border-r border-navy-800/80 bg-navy-900 text-white transition-all duration-200 lg:flex ${
          collapsed ? 'w-20' : 'w-64'
        } sticky top-0 h-screen shrink-0`}
      >
        <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
          <Link href="/" className="flex items-center gap-3 overflow-hidden">
            <div className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-royal-500 to-royal-700 text-white shadow-md ring-1 ring-white/20">
              <School className="h-5 w-5" />
              <BarChart3 className="absolute -bottom-1 -right-1 h-4 w-4 rounded-full bg-emerald-500 p-0.5 text-white ring-2 ring-navy-900" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <div className="truncate text-base font-bold tracking-tight text-white">
                  SchoolScope
                </div>
                <div className="truncate text-[11px] font-medium text-blue-200/80">
                  Education Research Portal
                </div>
              </div>
            )}
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((p) => !p)}
            className="rounded-lg p-1.5 text-slate-300 transition hover:bg-white/10 hover:text-white"
            aria-label="Toggle sidebar"
          >
            {collapsed ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
          </button>
        </div>

        <nav className="custom-scrollbar flex-1 space-y-5 overflow-y-auto px-3 py-5">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading}>
              {!collapsed && (
                <div className="mb-1.5 px-3 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  {group.heading}
                </div>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === '/'
                      ? pathname === '/'
                      : pathname === item.href || pathname.startsWith(`${item.href}/`);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={`group flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                        active
                          ? 'bg-royal-600 text-white shadow-sm ring-1 ring-white/15'
                          : 'text-slate-300 hover:bg-white/10 hover:text-white'
                      }`}
                      title={collapsed ? item.label : undefined}
                    >
                      <span className="flex items-center gap-3 overflow-hidden">
                        <Icon className="h-4 w-4 shrink-0" />
                        {!collapsed && <span className="truncate">{item.label}</span>}
                      </span>
                      {!collapsed && item.href === '/survey' && pendingCount > 0 && (
                        <span className="rounded-full bg-amber-400/20 px-1.5 py-0.5 text-[10px] font-bold text-amber-200">
                          {pendingCount}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {!collapsed && (
          <div className="border-t border-white/10 p-4">
            <div className="rounded-xl bg-white/5 p-3 ring-1 ring-white/10">
              <div className="flex items-center justify-between text-[11px]">
                <span className="font-semibold text-white">Kalaburagi Cluster</span>
                <span className="tabular-nums font-bold text-emerald-300">
                  {verifiedCount}/{schools.length} Verified
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-emerald-400 transition-all"
                  style={{ width: `${verifiedPct}%` }}
                />
              </div>
              <div className="mt-2 flex items-center justify-between text-[10px] text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <Database className="h-3 w-3 text-blue-300" />
                  Survey Vault Active
                </span>
                <span>{session.role}</span>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/60 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 flex-col bg-navy-900 p-4 text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-royal-600">
                  <School className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-bold">SchoolScope</div>
                  <div className="text-[11px] text-blue-200/80">Education Research Portal</div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1 text-slate-300 hover:bg-white/10"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav className="mt-4 space-y-1">
              {MOBILE_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active =
                  item.href === '/'
                    ? pathname === '/'
                    : pathname === item.href || pathname.startsWith(`${item.href}/`);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium ${
                      active ? 'bg-royal-600 text-white' : 'text-slate-300 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-slate-200/90 bg-white/95 px-4 py-3 backdrop-blur dark:border-slate-800 dark:bg-slate-900/95 lg:px-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setMobileOpen(true)}
                className="rounded-lg border border-slate-200 p-2 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 lg:hidden"
                aria-label="Open navigation menu"
              >
                <Menu className="h-4 w-4" />
              </button>
              <div>
                <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs">
                  <Link href="/" className="font-semibold text-slate-500 hover:text-slate-800 dark:text-slate-400">
                    SchoolScope
                  </Link>
                  <span className="text-slate-300 dark:text-slate-600">/</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {currentBreadcrumb}
                  </span>
                </nav>
                <div className="hidden text-[11px] text-slate-400 sm:block">
                  Kalaburagi District · Government Primary School Facilities Study
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <form onSubmit={handleGlobalSearchSubmit} className="relative hidden md:block">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={globalSearch}
                  onChange={(e) => setGlobalSearch(e.target.value)}
                  placeholder="Search schools, villages, or IDs..."
                  className="w-60 rounded-xl border border-slate-200 bg-slate-50/90 py-1.5 pl-8 pr-3 text-xs text-slate-900 transition focus:border-royal-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                />
              </form>

              <button
                type="button"
                onClick={() => setCommandOpen(true)}
                className="hidden items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 lg:inline-flex"
                title="Open Quick Jump (Ctrl+K)"
              >
                <Command className="h-3.5 w-3.5 text-royal-600" />
                <span>Quick Jump</span>
                <kbd className="rounded bg-white px-1.5 py-0.5 text-[10px] font-bold text-slate-400 ring-1 ring-slate-200 dark:bg-slate-900 dark:ring-slate-700">
                  ⌘K
                </kbd>
              </button>

              <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/80 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 xl:inline-flex">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                {schools.length} Schools Tracked
              </span>

              <button
                type="button"
                onClick={toggleDarkMode}
                className="rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
                aria-label="Toggle color theme"
              >
                {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>

              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setNotifOpen((p) => !p);
                    setProfileOpen(false);
                  }}
                  className="relative rounded-xl border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
                  aria-label="Notifications"
                >
                  <Bell className="h-4 w-4" />
                  {(pendingCount > 0 || baselineCount > 0) && (
                    <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-royal-600" />
                  )}
                </button>

                {notifOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-3.5 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-2 dark:border-slate-800">
                      <span className="text-xs font-bold text-slate-900 dark:text-white">
                        Audit &amp; Survey Notifications
                      </span>
                      <span className="text-[11px] font-semibold text-royal-600">
                        {verifiedCount}/{schools.length} Verified
                      </span>
                    </div>
                    <div className="mt-2.5 space-y-2 text-xs">
                      {baselineCount > 0 && (
                        <div className="rounded-xl bg-slate-50 p-2.5 text-slate-700 dark:bg-slate-800 dark:text-slate-200">
                          {baselineCount} baseline record(s) awaiting field verification visit.
                        </div>
                      )}
                      {pendingCount > 0 && (
                        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-900 dark:bg-blue-950/50 dark:text-blue-200">
                          {pendingCount} submitted survey(s) ready for Administrator sign-off.
                        </div>
                      )}
                      {verifiedCount === schools.length && schools.length > 0 && (
                        <div className="flex items-center gap-2 rounded-xl bg-emerald-50 p-2.5 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200">
                          <CheckCircle2 className="h-4 w-4 shrink-0" />
                          All school records verified.
                        </div>
                      )}
                      {auditLogs.slice(0, 3).map((log) => (
                        <div
                          key={log.id}
                          className="rounded-xl border border-slate-100 p-2 text-[11px] text-slate-600 dark:border-slate-800 dark:text-slate-300"
                        >
                          <div className="font-semibold text-slate-800 dark:text-slate-200">
                            {log.action}
                          </div>
                          <div className="mt-0.5 text-slate-400">
                            {log.changedBy} · {new Date(log.changedAt).toLocaleString()}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Account & Role Menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setProfileOpen((p) => !p);
                    setNotifOpen(false);
                  }}
                  className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                >
                  <span className="flex h-6 w-6 items-center justify-center rounded-lg bg-navy-900 text-[10px] font-bold text-white dark:bg-royal-600">
                    {initials}
                  </span>
                  <span className="hidden sm:inline">{session.role}</span>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl dark:border-slate-700 dark:bg-slate-900">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-3 dark:border-slate-800">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-navy-900 text-xs font-bold text-white dark:bg-royal-600">
                        {initials}
                      </div>
                      <div className="min-w-0">
                        <div className="truncate text-xs font-bold text-slate-900 dark:text-white">
                          {session.name}
                        </div>
                        <div className="truncate text-[11px] text-slate-500 dark:text-slate-400">
                          {session.email} · {session.role}
                        </div>
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="mb-1.5 flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        <Shield className="h-3 w-3" />
                        Workspace Role
                      </div>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(['Admin', 'Surveyor', 'Viewer'] as UserRole[]).map((r) => (
                          <button
                            key={r}
                            type="button"
                            onClick={() => {
                              switchDemoRole(r);
                              setProfileOpen(false);
                            }}
                            className={`rounded-lg border px-2 py-1.5 text-xs font-semibold transition ${
                              session.role === r
                                ? 'border-royal-600 bg-blue-50 text-royal-600 dark:bg-blue-950/60 dark:text-blue-300'
                                : 'border-slate-200 text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300'
                            }`}
                          >
                            {r}
                          </button>
                        ))}
                      </div>
                    </div>

                    <form
                      onSubmit={handleLoginSubmit}
                      className="mt-4 space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800"
                    >
                      <div className="text-[11px] font-semibold uppercase tracking-wide text-slate-500">
                        Sign In with Account
                      </div>
                      {loginError && (
                        <div className="text-[11px] text-rose-600">{loginError}</div>
                      )}
                      <input
                        type="email"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                        placeholder="Email address"
                      />
                      <input
                        type="password"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800"
                        placeholder="Password"
                      />
                      <button
                        type="submit"
                        className="w-full rounded-lg bg-navy-900 py-1.5 text-xs font-semibold text-white transition hover:bg-navy-800"
                      >
                        Authenticate Session
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowRefCreds((prev) => !prev)}
                        className="w-full pt-1 text-left text-[11px] font-medium text-royal-600 hover:underline"
                      >
                        {showRefCreds ? 'Hide reference credentials' : 'Show local test credentials'}
                      </button>

                      {showRefCreds && (
                        <div className="space-y-1 rounded-lg bg-slate-50 p-2 text-[10px] text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                          {DEMO_ACCOUNTS.map((acc) => (
                            <div key={acc.id}>
                              <strong>{acc.role}:</strong> {acc.email} / {acc.password}
                            </div>
                          ))}
                        </div>
                      )}
                    </form>
                  </div>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="mx-auto w-full max-w-[1440px] flex-1 p-4 lg:p-6">
          {children}
        </main>
      </div>

      <CommandPalette open={commandOpen} onClose={() => setCommandOpen(false)} />

      {/* Toast Stack */}
      {toasts.length > 0 && (
        <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`flex items-start gap-3 rounded-xl border px-4 py-3 text-xs shadow-lg ${
                t.tone === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-900'
                  : t.tone === 'success'
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-slate-200 bg-white text-slate-800'
              }`}
            >
              <div>
                <div className="font-bold">{t.title}</div>
                {t.description && <div className="mt-0.5">{t.description}</div>}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
