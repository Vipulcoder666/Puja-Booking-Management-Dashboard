'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  Search,
  Filter,
  ArrowUpDown,
  RotateCcw,
  Eye,
  ChevronLeft,
  ChevronRight,
  Inbox,
  AlertCircle,
  Plus,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmStatusModal } from '@/components/ui/ConfirmStatusModal';
import { CreateBookingModal } from '@/components/bookings/CreateBookingModal';
import { useAuth } from '@/components/ui/AuthContext';
import { useToast } from '@/components/ui/ToastContext';
import { fetchBookings, updateBookingStatus } from '@/services/bookingService';
import {
  Booking,
  BookingStatus,
  BookingsQueryParams,
  PaginationMeta,
} from '@/types/booking';
import { formatDate, formatINR } from '@/lib/formatters';
import { ApiError } from '@/lib/api';
import { getPujaMedia } from '@/lib/pujaMedia';

const STATUS_OPTIONS: Array<'All' | BookingStatus> = [
  'All',
  'Pending',
  'Confirmed',
  'In Progress',
  'Completed',
];

const SORT_OPTIONS: Array<{ value: BookingsQueryParams['sortBy']; label: string }> = [
  { value: 'createdAt', label: 'Booking Date' },
  { value: 'scheduledDate', label: 'Scheduled Date' },
  { value: 'amount', label: 'Amount' },
  { value: 'devoteeName', label: 'Devotee Name' },
];

function BookingsContent() {
  const { admin } = useAuth();
  const { showToast } = useToast();
  const router = useRouter();
  const searchParams = useSearchParams();

  const initialStatus = (searchParams.get('status') as 'All' | BookingStatus) || 'All';
  const initialSearch = searchParams.get('search') || '';

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);
  const [statusFilter, setStatusFilter] = useState<'All' | BookingStatus>(initialStatus);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState<NonNullable<BookingsQueryParams['sortBy']>>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Status confirmation modal state
  const [modalBooking, setModalBooking] = useState<Booking | null>(null);
  const [targetStatus, setTargetStatus] = useState<BookingStatus | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);

  // Sync URL query changes (e.g., clicking sidebar status links)
  useEffect(() => {
    const urlStatus = (searchParams.get('status') as 'All' | BookingStatus) || 'All';
    const urlSearch = searchParams.get('search') || '';
    setStatusFilter(STATUS_OPTIONS.includes(urlStatus) ? urlStatus : 'All');
    if (urlSearch) {
      setSearchInput(urlSearch);
      setDebouncedSearch(urlSearch);
    }
    setPage(1);
  }, [searchParams]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const loadBookings = useCallback(async () => {
    if (!admin) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetchBookings({
        page,
        limit,
        search: debouncedSearch,
        status: statusFilter,
        startDate,
        endDate,
        sortBy,
        sortOrder,
      });
      setBookings(res.bookings);
      setPagination(res.pagination);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch bookings');
    } finally {
      setLoading(false);
    }
  }, [admin, page, limit, debouncedSearch, statusFilter, startDate, endDate, sortBy, sortOrder]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleClearFilters = () => {
    setSearchInput('');
    setDebouncedSearch('');
    setStatusFilter('All');
    setStartDate('');
    setEndDate('');
    setSortBy('createdAt');
    setSortOrder('desc');
    setPage(1);
    router.replace('/bookings');
  };

  const openStatusConfirm = (booking: Booking, nextStatus: BookingStatus) => {
    if (booking.status === nextStatus) return;
    setModalBooking(booking);
    setTargetStatus(nextStatus);
  };

  const handleConfirmStatus = async (note: string) => {
    if (!modalBooking || !targetStatus) return;
    setUpdatingStatus(true);
    try {
      const updated = await updateBookingStatus(modalBooking.bookingId, targetStatus, note);
      setBookings((prev) =>
        prev.map((item) => (item._id === updated._id ? updated : item))
      );
      showToast({
        type: 'success',
        title: 'Status Updated',
        description: `${updated.bookingId} is now "${updated.status}".`,
      });
      setModalBooking(null);
      setTargetStatus(null);
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Could not update booking status';
      showToast({ type: 'error', title: 'Update Failed', description: msg });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const pageTitle =
    statusFilter === 'All' ? 'All Puja Bookings' : `${statusFilter} Bookings`;

  return (
    <DashboardShell
      title={pageTitle}
      subtitle="Search, filter, sort, and manage devotee puja reservations"
    >
      <div className="space-y-5">
        {/* Filter & Search Bar */}
        <div className="bg-white border border-ivory-300 rounded-2xl p-4 sm:p-5 shadow-xs space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
            {/* Search */}
            <div className="lg:col-span-4 relative">
              <Search className="w-4 h-4 text-espresso-700/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search Booking ID, Devotee, or Puja..."
                className="w-full pl-10 pr-3 py-2 text-sm bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500"
              />
            </div>

            {/* Status Filter */}
            <div className="lg:col-span-2 relative">
              <Filter className="w-3.5 h-3.5 text-espresso-700/60 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as 'All' | BookingStatus);
                  setPage(1);
                }}
                aria-label="Filter by status"
                className="w-full pl-8 pr-3 py-2 text-sm bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500"
              >
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st === 'All' ? 'All Statuses' : st}
                  </option>
                ))}
              </select>
            </div>

            {/* Date Range */}
            <div className="lg:col-span-2">
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  setStartDate(e.target.value);
                  setPage(1);
                }}
                aria-label="Start date"
                className="w-full px-3 py-2 text-sm bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500"
              />
            </div>
            <div className="lg:col-span-2">
              <input
                type="date"
                value={endDate}
                onChange={(e) => {
                  setEndDate(e.target.value);
                  setPage(1);
                }}
                aria-label="End date"
                className="w-full px-3 py-2 text-sm bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500"
              />
            </div>

            {/* Sort */}
            <div className="lg:col-span-2 flex items-center gap-1.5">
              <select
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value as NonNullable<BookingsQueryParams['sortBy']>);
                  setPage(1);
                }}
                aria-label="Sort by"
                className="w-full px-2.5 py-2 text-sm bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500"
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => setSortOrder((o) => (o === 'asc' ? 'desc' : 'asc'))}
                className="p-2 rounded-xl border border-ivory-300 bg-ivory-50 hover:bg-ivory-200 text-espresso-800 shrink-0"
                title={`Sort order: ${sortOrder === 'asc' ? 'Ascending' : 'Descending'}`}
                aria-label="Toggle sort order"
              >
                <ArrowUpDown className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-ivory-200 text-xs text-espresso-700">
            <span>
              Showing{' '}
              <strong className="text-espresso-900">{bookings.length}</strong> of{' '}
              <strong className="text-espresso-900">{pagination?.total ?? 0}</strong> bookings
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleClearFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-saffron-700 hover:bg-saffron-50 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Clear all filters</span>
              </button>
              <button
                type="button"
                onClick={() => setCreateOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-semibold shadow-xs transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>New Booking</span>
              </button>
            </div>
          </div>
        </div>

        {/* Error State */}
        {error && (
          <div className="p-4 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-between gap-3 text-sm text-red-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
            <button
              onClick={loadBookings}
              className="px-3 py-1.5 rounded-xl bg-white border border-red-200 text-xs font-semibold hover:bg-red-100"
            >
              Retry
            </button>
          </div>
        )}

        {/* Table Container */}
        <div className="bg-white border border-ivory-300 rounded-2xl shadow-xs overflow-hidden">
          {loading ? (
            <div className="p-5 space-y-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-14 bg-ivory-100 rounded-xl animate-pulse" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <div className="py-16 px-4 text-center flex flex-col items-center">
              <div className="w-12 h-12 rounded-2xl bg-ivory-100 border border-ivory-300 flex items-center justify-center text-espresso-700 mb-3">
                <Inbox className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-espresso-900">No bookings found</h3>
              <p className="text-xs text-espresso-700 mt-1 max-w-sm">
                No puja bookings match your current search or filter criteria. Try adjusting or clearing filters.
              </p>
              <button
                onClick={handleClearFilters}
                className="mt-4 px-4 py-2 rounded-xl bg-saffron-600 hover:bg-saffron-700 text-white text-xs font-semibold"
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden md:block overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-ivory-50 border-b border-ivory-200 text-[11px] font-semibold uppercase tracking-wider text-espresso-700">
                      <th className="py-3.5 px-4">Booking ID</th>
                      <th className="py-3.5 px-4">Devotee Name</th>
                      <th className="py-3.5 px-4">Puja Name</th>
                      <th className="py-3.5 px-4">Booking Date</th>
                      <th className="py-3.5 px-4">Puja Scheduled</th>
                      <th className="py-3.5 px-4">Amount</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-ivory-200 text-sm">
                    {bookings.map((b) => (
                      <tr key={b._id} className="hover:bg-ivory-50/75 transition-colors">
                        <td className="py-3.5 px-4 font-semibold text-saffron-700 whitespace-nowrap">
                          <Link href={`/bookings/${b.bookingId}`} className="hover:underline">
                            {b.bookingId}
                          </Link>
                        </td>
                        <td className="py-3.5 px-4">
                          <p className="font-medium text-espresso-900">{b.devoteeName}</p>
                          <p className="text-xs text-espresso-700">{b.phone}</p>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center gap-2.5">
                            <img
                              src={getPujaMedia(b.pujaName).image}
                              alt={b.pujaName}
                              className="w-8 h-8 rounded-lg object-cover border border-ivory-300 shrink-0"
                            />
                            <div>
                              <p className="font-medium text-espresso-800">{b.pujaName}</p>
                              <p className="text-[11px] text-espresso-700">
                                {getPujaMedia(b.pujaName).temple}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3.5 px-4 text-espresso-700 whitespace-nowrap">
                          {formatDate(b.createdAt)}
                        </td>
                        <td className="py-3.5 px-4 text-espresso-700 whitespace-nowrap">
                          {formatDate(b.scheduledDate)}
                        </td>
                        <td className="py-3.5 px-4 font-semibold text-espresso-900 whitespace-nowrap">
                          {formatINR(b.amount)}
                        </td>
                        <td className="py-3.5 px-4">
                          <StatusBadge status={b.status} />
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex items-center justify-end gap-2">
                            <select
                              value={b.status}
                              onChange={(e) =>
                                openStatusConfirm(b, e.target.value as BookingStatus)
                              }
                              aria-label={`Change status for ${b.bookingId}`}
                              className="px-2 py-1.5 text-xs bg-ivory-50 border border-ivory-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-saffron-500/30"
                            >
                              {(['Pending', 'Confirmed', 'In Progress', 'Completed'] as BookingStatus[]).map(
                                (st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                )
                              )}
                            </select>
                            <Link
                              href={`/bookings/${b.bookingId}`}
                              className="p-1.5 rounded-lg border border-ivory-300 text-espresso-800 hover:bg-saffron-50 hover:text-saffron-700 hover:border-saffron-200 transition-colors"
                              title="Inspect booking details"
                            >
                              <Eye className="w-4 h-4" />
                            </Link>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Card List (zero horizontal overflow) */}
              <div className="md:hidden divide-y divide-ivory-200">
                {bookings.map((b) => (
                  <div key={b._id} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <Link
                          href={`/bookings/${b.bookingId}`}
                          className="text-xs font-bold text-saffron-700 hover:underline"
                        >
                          {b.bookingId}
                        </Link>
                        <p className="text-sm font-bold text-espresso-900 mt-0.5">
                          {b.devoteeName}
                        </p>
                        <p className="text-xs text-espresso-700">{b.pujaName}</p>
                      </div>
                      <StatusBadge status={b.status} />
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs bg-ivory-50 p-2.5 rounded-xl border border-ivory-200">
                      <div>
                        <span className="text-espresso-700 block">Booked</span>
                        <span className="font-medium text-espresso-900">
                          {formatDate(b.createdAt)}
                        </span>
                      </div>
                      <div>
                        <span className="text-espresso-700 block">Scheduled</span>
                        <span className="font-medium text-espresso-900">
                          {formatDate(b.scheduledDate)}
                        </span>
                      </div>
                      <div>
                        <span className="text-espresso-700 block">Amount</span>
                        <span className="font-bold text-espresso-900">{formatINR(b.amount)}</span>
                      </div>
                      <div>
                        <span className="text-espresso-700 block">Phone</span>
                        <span className="font-medium text-espresso-900">{b.phone}</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between gap-2">
                      <select
                        value={b.status}
                        onChange={(e) =>
                          openStatusConfirm(b, e.target.value as BookingStatus)
                        }
                        aria-label={`Change status for ${b.bookingId}`}
                        className="flex-1 px-2.5 py-2 text-xs bg-ivory-50 border border-ivory-300 rounded-xl"
                      >
                        {(['Pending', 'Confirmed', 'In Progress', 'Completed'] as BookingStatus[]).map(
                          (st) => (
                            <option key={st} value={st}>
                              {st}
                            </option>
                          )
                        )}
                      </select>
                      <Link
                        href={`/bookings/${b.bookingId}`}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-saffron-600 text-white text-xs font-semibold"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Details</span>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Pagination Footer */}
              {pagination && (
                <div className="px-4 sm:px-5 py-3.5 border-t border-ivory-200 bg-ivory-50/50 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 text-espresso-700">
                    <span>Rows per page:</span>
                    <select
                      value={limit}
                      onChange={(e) => {
                        setLimit(Number(e.target.value));
                        setPage(1);
                      }}
                      aria-label="Rows per page"
                      className="px-2 py-1 bg-white border border-ivory-300 rounded-lg text-espresso-900 font-medium"
                    >
                      {[5, 10, 20, 50].map((sz) => (
                        <option key={sz} value={sz}>
                          {sz}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-espresso-700">
                      Page <strong className="text-espresso-900">{pagination.page}</strong> of{' '}
                      <strong className="text-espresso-900">{pagination.totalPages}</strong>
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={!pagination.hasPrevPage}
                        onClick={() => setPage((p) => Math.max(1, p - 1))}
                        className="p-1.5 rounded-lg border border-ivory-300 bg-white hover:bg-ivory-100 disabled:opacity-40"
                        aria-label="Previous page"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        disabled={!pagination.hasNextPage}
                        onClick={() => setPage((p) => p + 1)}
                        className="p-1.5 rounded-lg border border-ivory-300 bg-white hover:bg-ivory-100 disabled:opacity-40"
                        aria-label="Next page"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      <ConfirmStatusModal
        open={Boolean(modalBooking && targetStatus)}
        bookingId={modalBooking?.bookingId || ''}
        currentStatus={modalBooking?.status || 'Pending'}
        targetStatus={targetStatus}
        submitting={updatingStatus}
        onConfirm={handleConfirmStatus}
        onCancel={() => {
          setModalBooking(null);
          setTargetStatus(null);
        }}
      />

      <CreateBookingModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => {
          setPage(1);
          loadBookings();
        }}
      />
    </DashboardShell>
  );
}

export default function BookingsPage() {
  return (
    <Suspense fallback={null}>
      <BookingsContent />
    </Suspense>
  );
}
