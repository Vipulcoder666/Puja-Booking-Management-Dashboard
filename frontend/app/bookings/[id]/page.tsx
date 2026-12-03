'use client';

import React, { Suspense, useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import {
  ArrowLeft,
  Calendar,
  Clock,
  CreditCard,
  Edit3,
  Mail,
  MapPin,
  Phone,
  Sparkles,
  User,
  AlertCircle,
  CheckCircle2,
  X,
} from 'lucide-react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { ConfirmStatusModal } from '@/components/ui/ConfirmStatusModal';
import { useAuth } from '@/components/ui/AuthContext';
import { useToast } from '@/components/ui/ToastContext';
import {
  fetchBookingById,
  updateBookingDetails,
  updateBookingStatus,
} from '@/services/bookingService';
import { Booking, BookingStatus, PaymentStatus } from '@/types/booking';
import { formatDate, formatDateTime, formatINR } from '@/lib/formatters';
import { ApiError } from '@/lib/api';
import { getPujaMedia } from '@/lib/pujaMedia';

const ALL_STATUSES: BookingStatus[] = ['Pending', 'Confirmed', 'In Progress', 'Completed'];

function BookingDetailsContent() {
  const params = useParams<{ id: string }>();
  const bookingIdParam = params?.id || '';
  const { admin } = useAuth();
  const { showToast } = useToast();

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Status update modal
  const [pendingStatus, setPendingStatus] = useState<BookingStatus | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState(false);

  // Edit modal
  const [editOpen, setEditOpen] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editForm, setEditForm] = useState({
    devoteeName: '',
    email: '',
    phone: '',
    gotra: '',
    address: '',
    scheduledDate: '',
    specialInstructions: '',
    paymentStatus: 'Paid' as PaymentStatus,
  });

  const loadBooking = useCallback(async () => {
    if (!admin || !bookingIdParam) return;
    setLoading(true);
    setError('');
    try {
      const data = await fetchBookingById(bookingIdParam);
      setBooking(data);
      setEditForm({
        devoteeName: data.devoteeName,
        email: data.email,
        phone: data.phone,
        gotra: data.gotra || '',
        address: data.address || '',
        scheduledDate: data.scheduledDate ? data.scheduledDate.slice(0, 10) : '',
        specialInstructions: data.specialInstructions || '',
        paymentStatus: data.paymentStatus,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load booking details');
    } finally {
      setLoading(false);
    }
  }, [admin, bookingIdParam]);

  useEffect(() => {
    loadBooking();
  }, [loadBooking]);

  const handleConfirmStatus = async (note: string) => {
    if (!booking || !pendingStatus) return;
    setUpdatingStatus(true);
    try {
      const updated = await updateBookingStatus(booking.bookingId, pendingStatus, note);
      setBooking(updated);
      setPendingStatus(null);
      showToast({
        type: 'success',
        title: 'Status Updated',
        description: `Booking ${updated.bookingId} updated to ${updated.status}.`,
      });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to update status';
      showToast({ type: 'error', title: 'Update Failed', description: msg });
    } finally {
      setUpdatingStatus(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!booking) return;
    setSavingEdit(true);
    try {
      const updated = await updateBookingDetails(booking.bookingId, {
        ...editForm,
        scheduledDate: editForm.scheduledDate
          ? new Date(editForm.scheduledDate).toISOString()
          : booking.scheduledDate,
      });
      setBooking(updated);
      setEditOpen(false);
      showToast({
        type: 'success',
        title: 'Booking Updated',
        description: 'Devotee and schedule details saved to MongoDB.',
      });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to save changes';
      showToast({ type: 'error', title: 'Save Failed', description: msg });
    } finally {
      setSavingEdit(false);
    }
  };

  return (
    <DashboardShell
      title={booking ? `Booking ${booking.bookingId}` : 'Booking Details'}
      subtitle="Inspect devotee sankalp, offerings, payment, and ritual timeline"
    >
      <div className="space-y-6">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/bookings"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-espresso-700 hover:text-saffron-700"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Bookings</span>
          </Link>

          {booking && (
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => setEditOpen(true)}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-ivory-300 bg-white hover:bg-ivory-100 text-xs font-semibold text-espresso-800"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Details</span>
              </button>

              <select
                value={booking.status}
                onChange={(e) => {
                  const next = e.target.value as BookingStatus;
                  if (next !== booking.status) setPendingStatus(next);
                }}
                aria-label="Update booking status"
                className="px-3.5 py-2 rounded-xl bg-saffron-600 text-white text-xs font-semibold focus:outline-none cursor-pointer"
              >
                {ALL_STATUSES.map((st) => (
                  <option key={st} value={st} className="bg-white text-espresso-900">
                    Status: {st}
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        {loading ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2 h-80 bg-white border border-ivory-300 rounded-2xl animate-pulse" />
            <div className="h-80 bg-white border border-ivory-300 rounded-2xl animate-pulse" />
          </div>
        ) : error || !booking ? (
          <div className="p-6 rounded-2xl bg-red-50 border border-red-200 flex items-center justify-between gap-3 text-sm text-red-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{error || 'Booking not found'}</span>
            </div>
            <Link
              href="/bookings"
              className="px-3.5 py-1.5 rounded-xl bg-white border border-red-200 text-xs font-semibold"
            >
              Return to list
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left 2 Columns */}
            <div className="lg:col-span-2 space-y-6">
              {/* Booking Information */}
              <section className="bg-white border border-ivory-300 rounded-2xl p-5 sm:p-6 shadow-xs">
                <div className="flex flex-wrap items-start justify-between gap-3 pb-4 border-b border-ivory-200">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-gold-500">
                      Booking Information
                    </p>
                    <h2 className="font-serif text-2xl font-bold text-espresso-900 mt-0.5">
                      {booking.bookingId}
                    </h2>
                  </div>
                  <StatusBadge status={booking.status} size="md" />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 text-sm">
                  <div className="flex items-start gap-3">
                    <Calendar className="w-4 h-4 text-saffron-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-espresso-700">Booking Created</p>
                      <p className="font-semibold text-espresso-900">
                        {formatDateTime(booking.createdAt)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Clock className="w-4 h-4 text-saffron-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-espresso-700">Scheduled Puja Date</p>
                      <p className="font-semibold text-espresso-900">
                        {formatDate(booking.scheduledDate)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CreditCard className="w-4 h-4 text-saffron-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-espresso-700">Booking Amount</p>
                      <p className="font-bold text-lg text-espresso-900">
                        {formatINR(booking.amount)}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-saffron-600 mt-0.5 shrink-0" />
                    <div>
                      <p className="text-xs text-espresso-700">Last Updated</p>
                      <p className="font-semibold text-espresso-900">
                        {formatDateTime(booking.updatedAt)}
                      </p>
                    </div>
                  </div>
                </div>
              </section>

              {/* Puja Information */}
              <section className="bg-white border border-ivory-300 rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex items-center gap-2 pb-3 border-b border-ivory-200">
                  <Sparkles className="w-4 h-4 text-saffron-600" />
                  <h3 className="text-sm font-bold uppercase tracking-wider text-espresso-800">
                    Puja Information
                  </h3>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <img
                    src={getPujaMedia(booking.pujaName).image}
                    alt={booking.pujaName}
                    className="w-full sm:w-36 h-32 sm:h-28 rounded-xl object-cover border border-gold-200 shadow-xs shrink-0"
                  />
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center gap-2 mb-1">
                      <span className="px-2.5 py-0.5 rounded-full bg-gold-100 border border-gold-200 text-[11px] font-semibold text-gold-500">
                        {getPujaMedia(booking.pujaName).category}
                      </span>
                      <span className="text-xs text-espresso-700 font-medium">
                        {getPujaMedia(booking.pujaName).temple}
                      </span>
                    </div>
                    <p className="text-lg font-bold text-espresso-900">{booking.pujaName}</p>
                    <p className="text-sm text-espresso-700 mt-1 leading-relaxed">
                      {booking.pujaDescription || 'Traditional Vedic Puja performed by certified Acharyas.'}
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-semibold text-espresso-700 mb-2">Selected Offerings</p>
                  {booking.selectedOfferings && booking.selectedOfferings.length > 0 ? (
                    <div className="flex flex-wrap gap-2">
                      {booking.selectedOfferings.map((item) => (
                        <span
                          key={item}
                          className="px-3 py-1 rounded-full bg-saffron-50 border border-saffron-200 text-xs font-medium text-saffron-700"
                        >
                          {item}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-espresso-700">Standard Puja Samagri included</p>
                  )}
                </div>

                <div className="p-3.5 rounded-xl bg-ivory-50 border border-ivory-200">
                  <p className="text-xs font-semibold text-espresso-800">Special Instructions / Sankalp</p>
                  <p className="text-sm text-espresso-700 mt-1">
                    {booking.specialInstructions || 'No special instructions provided.'}
                  </p>
                </div>
              </section>

              {/* Devotee & Payment Information */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <section className="bg-white border border-ivory-300 rounded-2xl p-5 shadow-xs space-y-3">
                  <div className="flex items-center gap-2 pb-3 border-b border-ivory-200">
                    <User className="w-4 h-4 text-saffron-600" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-espresso-800">
                      Devotee Information
                    </h3>
                  </div>

                  <div className="space-y-2.5 text-sm">
                    <div>
                      <p className="text-xs text-espresso-700">Full Name</p>
                      <p className="font-semibold text-espresso-900">{booking.devoteeName}</p>
                    </div>
                    <div className="flex items-center gap-2 text-espresso-800">
                      <Mail className="w-3.5 h-3.5 text-espresso-700 shrink-0" />
                      <span className="truncate">{booking.email}</span>
                    </div>
                    <div className="flex items-center gap-2 text-espresso-800">
                      <Phone className="w-3.5 h-3.5 text-espresso-700 shrink-0" />
                      <span>{booking.phone}</span>
                    </div>
                    <div>
                      <p className="text-xs text-espresso-700">Gotra</p>
                      <p className="font-medium text-espresso-900">{booking.gotra || 'Not specified'}</p>
                    </div>
                    <div className="flex items-start gap-2 text-espresso-800">
                      <MapPin className="w-3.5 h-3.5 text-espresso-700 mt-0.5 shrink-0" />
                      <span className="text-xs leading-relaxed">
                        {booking.address || 'Address not provided'}
                      </span>
                    </div>
                  </div>
                </section>

                <section className="bg-white border border-ivory-300 rounded-2xl p-5 shadow-xs space-y-3">
                  <div className="flex items-center gap-2 pb-3 border-b border-ivory-200">
                    <CreditCard className="w-4 h-4 text-saffron-600" />
                    <h3 className="text-sm font-bold uppercase tracking-wider text-espresso-800">
                      Payment Information
                    </h3>
                  </div>

                  <div className="space-y-2.5 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-espresso-700">Total Amount</span>
                      <span className="font-bold text-espresso-900">{formatINR(booking.amount)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-espresso-700">Payment Status</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                          booking.paymentStatus === 'Paid'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {booking.paymentStatus}
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-espresso-700">Method</span>
                      <span className="font-medium text-espresso-900">{booking.paymentMethod}</span>
                    </div>
                    <div>
                      <p className="text-xs text-espresso-700">Transaction Reference</p>
                      <p className="font-mono text-xs text-espresso-900 mt-0.5 bg-ivory-50 px-2.5 py-1.5 rounded-lg border border-ivory-200">
                        {booking.transactionReference || 'Awaiting payment confirmation'}
                      </p>
                    </div>
                  </div>
                </section>
              </div>
            </div>

            {/* Right Column: Activity Timeline */}
            <div className="bg-white border border-ivory-300 rounded-2xl p-5 sm:p-6 shadow-xs h-fit">
              <h3 className="text-sm font-bold uppercase tracking-wider text-espresso-800 pb-3 border-b border-ivory-200">
                Booking Activity Timeline
              </h3>

              <div className="mt-4 space-y-5 relative before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-0.5 before:bg-ivory-300">
                {[...(booking.statusHistory || [])].reverse().map((item, idx) => (
                  <div key={`${item.status}-${idx}`} className="relative pl-8">
                    <span className="absolute left-0 top-1 w-6 h-6 rounded-full bg-saffron-50 border-2 border-saffron-600 flex items-center justify-center">
                      <span className="w-2 h-2 rounded-full bg-saffron-600" />
                    </span>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="text-xs text-espresso-800 font-medium">{item.note}</p>
                      <p className="text-[11px] text-espresso-700">
                        By {item.changedBy} • {formatDateTime(item.changedAt)}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Status Confirmation Modal */}
      <ConfirmStatusModal
        open={Boolean(booking && pendingStatus)}
        bookingId={booking?.bookingId || ''}
        currentStatus={booking?.status || 'Pending'}
        targetStatus={pendingStatus}
        submitting={updatingStatus}
        onConfirm={handleConfirmStatus}
        onCancel={() => setPendingStatus(null)}
      />

      {/* Edit Booking Modal */}
      {editOpen && booking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-900/45 backdrop-blur-xs p-4 overflow-y-auto">
          <div className="bg-white border border-ivory-300 rounded-2xl shadow-xl max-w-lg w-full p-6 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-ivory-200">
              <h3 className="text-base font-bold text-espresso-900">
                Edit Booking ({booking.bookingId})
              </h3>
              <button
                onClick={() => setEditOpen(false)}
                className="p-1 rounded-lg text-espresso-700 hover:bg-ivory-100"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="mt-4 space-y-3.5 text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Devotee Name
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.devoteeName}
                    onChange={(e) => setEditForm({ ...editForm, devoteeName: e.target.value })}
                    className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Phone
                  </label>
                  <input
                    type="text"
                    required
                    value={editForm.phone}
                    onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                    className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    required
                    value={editForm.email}
                    onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                    className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Gotra
                  </label>
                  <input
                    type="text"
                    value={editForm.gotra}
                    onChange={(e) => setEditForm({ ...editForm, gotra: e.target.value })}
                    className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Scheduled Puja Date
                  </label>
                  <input
                    type="date"
                    required
                    value={editForm.scheduledDate}
                    onChange={(e) => setEditForm({ ...editForm, scheduledDate: e.target.value })}
                    className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-espresso-800 mb-1">
                    Payment Status
                  </label>
                  <select
                    value={editForm.paymentStatus}
                    onChange={(e) =>
                      setEditForm({ ...editForm, paymentStatus: e.target.value as PaymentStatus })
                    }
                    className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl"
                  >
                    {(['Paid', 'Pending', 'Failed', 'Refunded'] as PaymentStatus[]).map((ps) => (
                      <option key={ps} value={ps}>
                        {ps}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-espresso-800 mb-1">
                  Address
                </label>
                <input
                  type="text"
                  value={editForm.address}
                  onChange={(e) => setEditForm({ ...editForm, address: e.target.value })}
                  className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-espresso-800 mb-1">
                  Special Instructions
                </label>
                <textarea
                  rows={2}
                  value={editForm.specialInstructions}
                  onChange={(e) =>
                    setEditForm({ ...editForm, specialInstructions: e.target.value })
                  }
                  className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl"
                />
              </div>

              <div className="pt-2 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  disabled={savingEdit}
                  className="px-4 py-2 text-xs font-semibold rounded-xl border border-ivory-300 text-espresso-800 hover:bg-ivory-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="px-4 py-2 text-xs font-semibold rounded-xl bg-saffron-600 hover:bg-saffron-700 disabled:opacity-60 text-white"
                >
                  {savingEdit ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

export default function BookingDetailsPage() {
  return (
    <Suspense fallback={null}>
      <BookingDetailsContent />
    </Suspense>
  );
}
