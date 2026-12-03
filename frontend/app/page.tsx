'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowUpRight, RefreshCw, AlertCircle } from 'lucide-react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { StatCards } from '@/components/dashboard/StatCards';
import { BookingAnalyticsChart } from '@/components/dashboard/BookingAnalyticsChart';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { useAuth } from '@/components/ui/AuthContext';
import { fetchDashboardAnalytics, fetchDashboardStats } from '@/services/dashboardService';
import { fetchBookings } from '@/services/bookingService';
import { Booking, DashboardAnalytics, DashboardStats } from '@/types/booking';
import { formatDate, formatINR } from '@/lib/formatters';
import { getPujaMedia } from '@/lib/pujaMedia';

function DashboardContent() {
  const { admin } = useAuth();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [analytics, setAnalytics] = useState<DashboardAnalytics | null>(null);
  const [recentBookings, setRecentBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    if (!admin) return;
    setLoading(true);
    setError('');
    try {
      const [statsRes, analyticsRes, bookingsRes] = await Promise.all([
        fetchDashboardStats(),
        fetchDashboardAnalytics(),
        fetchBookings({ page: 1, limit: 6, sortBy: 'createdAt', sortOrder: 'desc' }),
      ]);
      setStats(statsRes);
      setAnalytics(analyticsRes);
      setRecentBookings(bookingsRes.bookings);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }, [admin]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  return (
    <DashboardShell
      title="Dashboard Overview"
      subtitle="Real-time Aaradhya Setu puja bookings, revenue & ritual progress"
    >
      <div className="space-y-6">
        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-between gap-3 text-sm text-red-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={loadDashboard}
              className="px-3 py-1.5 rounded-xl bg-white border border-red-200 text-xs font-semibold hover:bg-red-100"
            >
              Retry
            </button>
          </div>
        )}

        {/* Aaradhya Setu Temple Desk Hero Banner */}
        <div className="relative rounded-2xl overflow-hidden border border-gold-200 shadow-sm">
          <img
            src="/images/temple-hero.jpg"
            alt="Aaradhya Setu Temple Sanctum"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-espresso-900/90 via-espresso-900/75 to-saffron-700/55" />
          <div className="relative z-10 p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 text-white">
            <div className="space-y-1 max-w-xl">
              <p className="text-[11px] font-semibold uppercase tracking-widest text-gold-200">
                Aaradhya Setu • Sacred Temple Desk
              </p>
              <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-tight">
                Namaste, {admin?.name || 'Admin'}
              </h2>
              <p className="text-xs sm:text-sm text-ivory-200">
                Coordinating Vedic Pujas, personalized Sankalps, Chadhava offerings &amp; prasad
                dispatch across 120+ partner temples.
              </p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={loadDashboard}
                disabled={loading}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-white/25 bg-white/15 hover:bg-white/25 backdrop-blur-sm text-xs font-semibold text-white transition-colors"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <Link
                href="/bookings"
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-saffron-600 hover:bg-saffron-500 text-white text-xs font-semibold shadow-sm transition-colors"
              >
                <span>Manage Bookings</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Summary KPI Cards */}
        <StatCards stats={stats} loading={loading} />

        {/* Analytics Charts */}
        <BookingAnalyticsChart analytics={analytics} loading={loading} />

        {/* Recent Bookings Section */}
        <div className="bg-white border border-ivory-300 rounded-2xl shadow-xs overflow-hidden">
          <div className="px-5 py-4 border-b border-ivory-200 flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-espresso-900">Recent Bookings</h2>
              <p className="text-xs text-espresso-700">Latest puja requests received from devotees</p>
            </div>
            <Link
              href="/bookings"
              className="text-xs font-semibold text-saffron-600 hover:text-saffron-700 inline-flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-12 bg-ivory-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : recentBookings.length === 0 ? (
            <div className="p-10 text-center text-sm text-espresso-700">
              No bookings found in the database yet.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-ivory-50 border-b border-ivory-200 text-[11px] font-semibold uppercase tracking-wider text-espresso-700">
                    <th className="py-3 px-5">Booking ID</th>
                    <th className="py-3 px-4">Devotee</th>
                    <th className="py-3 px-4">Puja</th>
                    <th className="py-3 px-4">Scheduled</th>
                    <th className="py-3 px-4">Amount</th>
                    <th className="py-3 px-5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-ivory-200 text-sm">
                  {recentBookings.map((b) => {
                    const media = getPujaMedia(b.pujaName);
                    return (
                    <tr key={b._id} className="hover:bg-ivory-50/80 transition-colors">
                      <td className="py-3.5 px-5 font-semibold text-saffron-700">
                        <Link href={`/bookings/${b.bookingId}`} className="hover:underline">
                          {b.bookingId}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 font-medium text-espresso-900">{b.devoteeName}</td>
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={media.image}
                            alt={b.pujaName}
                            className="w-9 h-9 rounded-lg object-cover border border-ivory-300 shrink-0"
                          />
                          <div>
                            <p className="font-medium text-espresso-900">{b.pujaName}</p>
                            <p className="text-[11px] text-espresso-700">{media.temple}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-espresso-700 whitespace-nowrap">
                        {formatDate(b.scheduledDate)}
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-espresso-900 whitespace-nowrap">
                        {formatINR(b.amount)}
                      </td>
                      <td className="py-3.5 px-5">
                        <StatusBadge status={b.status} />
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </DashboardShell>
  );
}

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <DashboardContent />
    </Suspense>
  );
}
