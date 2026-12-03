'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  LayoutDashboard,
  BookOpenCheck,
  Clock3,
  CheckCircle2,
  Flame,
  Sparkles,
  Settings,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Search,
  Bell,
  LogOut,
  CalendarDays,
} from 'lucide-react';
import { useAuth } from '@/components/ui/AuthContext';
import { cn } from '@/lib/formatters';

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  matchStatus?: string;
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/', icon: LayoutDashboard },
  { label: 'All Bookings', href: '/bookings', icon: BookOpenCheck, matchStatus: 'All' },
  { label: 'Pending Bookings', href: '/bookings?status=Pending', icon: Clock3, matchStatus: 'Pending' },
  { label: 'Confirmed Bookings', href: '/bookings?status=Confirmed', icon: CheckCircle2, matchStatus: 'Confirmed' },
  { label: 'In Progress', href: '/bookings?status=In%20Progress', icon: Flame, matchStatus: 'In Progress' },
  { label: 'Completed Bookings', href: '/bookings?status=Completed', icon: Sparkles, matchStatus: 'Completed' },
  { label: 'Settings', href: '/settings', icon: Settings },
];

export function DashboardShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
}) {
  const { admin, loading, logout } = useAuth();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);

  const todayFormatted = useMemo(() => {
    return new Intl.DateTimeFormat('en-IN', {
      weekday: 'short',
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    }).format(new Date());
  }, []);

  const currentStatus = searchParams.get('status') || 'All';

  const isActiveNav = (item: NavItem) => {
    if (item.href === '/') return pathname === '/';
    if (item.href === '/settings') return pathname === '/settings';
    if (pathname.startsWith('/bookings')) {
      return item.matchStatus === currentStatus;
    }
    return false;
  };

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q) {
      router.push('/bookings');
    } else {
      router.push(`/bookings?search=${encodeURIComponent(q)}`);
    }
  };

  if (loading || !admin) {
    return (
      <div className="min-h-screen bg-ivory-100 flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 rounded-full border-4 border-saffron-200 border-t-saffron-600 animate-spin" />
          <p className="text-sm text-espresso-700 font-medium">Loading Aaradhya Setu Admin...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-ivory-100 text-espresso-900 flex">
      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-40 bg-espresso-900/40 backdrop-blur-xs lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          'fixed lg:sticky top-0 left-0 z-50 h-screen bg-white border-r border-ivory-300 flex flex-col transition-all duration-200 shrink-0',
          collapsed ? 'lg:w-20' : 'lg:w-64',
          mobileOpen ? 'translate-x-0 w-64' : '-translate-x-full lg:translate-x-0'
        )}
      >
        {/* Brand */}
        <div className="h-16 px-4 border-b border-ivory-300 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-saffron-500 to-saffron-700 flex items-center justify-center text-white shadow-sm shrink-0">
              <Flame className="w-5 h-5" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-serif text-lg font-bold leading-none text-espresso-900 truncate">
                  Aaradhya Setu
                </p>
                <p className="text-[11px] text-gold-500 font-medium tracking-wide uppercase mt-0.5">
                  Puja Admin
                </p>
              </div>
            )}
          </Link>

          <button
            onClick={() => setMobileOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-espresso-700 hover:bg-ivory-200"
            aria-label="Close sidebar"
          >
            <X className="w-5 h-5" />
          </button>

          <button
            onClick={() => setCollapsed((c) => !c)}
            className="hidden lg:flex p-1.5 rounded-lg text-espresso-700 hover:bg-ivory-200 transition-colors"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active = isActiveNav(item);
            return (
              <Link
                key={item.label}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={cn(
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all',
                  active
                    ? 'bg-saffron-50 text-saffron-700 border border-saffron-200/80 shadow-xs'
                    : 'text-espresso-700 hover:bg-ivory-100 hover:text-espresso-900',
                  collapsed && 'lg:justify-center lg:px-2'
                )}
                title={collapsed ? item.label : undefined}
              >
                <Icon
                  className={cn(
                    'w-5 h-5 shrink-0',
                    active ? 'text-saffron-600' : 'text-espresso-700/75'
                  )}
                />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className="p-3 border-t border-ivory-300">
          <button
            onClick={logout}
            className={cn(
              'w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-espresso-700 hover:bg-red-50 hover:text-red-700 transition-colors',
              collapsed && 'lg:justify-center lg:px-2'
            )}
            title="Sign out"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Sign Out</span>}
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-ivory-300 px-4 sm:px-6 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden p-2 rounded-xl border border-ivory-300 text-espresso-800 hover:bg-ivory-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="text-base sm:text-lg font-bold text-espresso-900 truncate">{title}</h1>
              {subtitle && (
                <p className="hidden sm:block text-xs text-espresso-700 truncate">{subtitle}</p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Search */}
            <form onSubmit={handleGlobalSearch} className="hidden md:flex items-center relative">
              <Search className="w-4 h-4 text-espresso-700/60 absolute left-3 pointer-events-none" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search ID, devotee, puja..."
                className="w-56 lg:w-64 pl-9 pr-3 py-1.5 text-sm bg-ivory-100 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500"
              />
            </form>

            {/* Current date */}
            <div className="hidden xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-ivory-100 border border-ivory-300 text-xs font-medium text-espresso-700">
              <CalendarDays className="w-3.5 h-3.5 text-gold-500" />
              <span>{todayFormatted}</span>
            </div>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => setNotifOpen((o) => !o)}
                className="relative p-2 rounded-xl border border-ivory-300 bg-white hover:bg-ivory-100 text-espresso-800 transition-colors"
                aria-label="Notifications"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-saffron-600" />
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-72 bg-white border border-ivory-300 rounded-2xl shadow-lg p-3 z-50">
                  <div className="flex items-center justify-between pb-2 border-b border-ivory-200">
                    <p className="text-xs font-semibold uppercase tracking-wider text-espresso-700">
                      Temple Desk Alerts
                    </p>
                    <button
                      onClick={() => setNotifOpen(false)}
                      className="text-xs text-saffron-600 hover:underline"
                    >
                      Close
                    </button>
                  </div>
                  <div className="py-2 space-y-2 text-xs text-espresso-700">
                    <Link
                      href="/bookings?status=Pending"
                      onClick={() => setNotifOpen(false)}
                      className="block p-2 rounded-xl hover:bg-ivory-100 transition-colors"
                    >
                      <p className="font-semibold text-espresso-900">Review Pending Bookings</p>
                      <p className="text-espresso-700 mt-0.5">
                        Assign Pandits and confirm muhurat slots for awaiting devotees.
                      </p>
                    </Link>
                    <Link
                      href="/bookings?status=In%20Progress"
                      onClick={() => setNotifOpen(false)}
                      className="block p-2 rounded-xl hover:bg-ivory-100 transition-colors"
                    >
                      <p className="font-semibold text-espresso-900">Active Rituals Today</p>
                      <p className="text-espresso-700 mt-0.5">
                        Monitor ongoing pujas and mark completed once prasad is dispatched.
                      </p>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Admin Profile */}
            <div className="flex items-center gap-2.5 pl-2 border-l border-ivory-300">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-saffron-500 to-gold-500 text-white flex items-center justify-center text-xs font-bold shadow-xs">
                {admin.name?.charAt(0).toUpperCase() || 'A'}
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <p className="text-xs font-semibold text-espresso-900">{admin.name}</p>
                <p className="text-[11px] text-espresso-700 capitalize">{admin.role}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">{children}</main>
      </div>
    </div>
  );
}
