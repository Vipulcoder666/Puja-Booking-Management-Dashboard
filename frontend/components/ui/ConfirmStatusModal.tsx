'use client';

import React, { useState } from 'react';
import { X, AlertTriangle } from 'lucide-react';
import { BookingStatus } from '@/types/booking';
import { StatusBadge } from '@/components/ui/StatusBadge';

interface ConfirmStatusModalProps {
  open: boolean;
  bookingId: string;
  currentStatus: BookingStatus;
  targetStatus: BookingStatus | null;
  submitting: boolean;
  onConfirm: (note: string) => Promise<void>;
  onCancel: () => void;
}

export function ConfirmStatusModal({
  open,
  bookingId,
  currentStatus,
  targetStatus,
  submitting,
  onConfirm,
  onCancel,
}: ConfirmStatusModalProps) {
  const [note, setNote] = useState('');

  if (!open || !targetStatus) return null;

  const handleConfirm = async () => {
    await onConfirm(note.trim());
    setNote('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-900/45 backdrop-blur-xs p-4">
      <div className="bg-white border border-ivory-300 rounded-2xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-saffron-50 text-saffron-600 flex items-center justify-center">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-espresso-900">Confirm Status Change</h3>
              <p className="text-xs text-espresso-700">Booking {bookingId}</p>
            </div>
          </div>
          <button
            onClick={onCancel}
            disabled={submitting}
            className="p-1 rounded-lg text-espresso-700 hover:bg-ivory-100"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-4 p-3.5 rounded-xl bg-ivory-50 border border-ivory-200 flex items-center justify-between gap-2 text-xs">
          <div className="flex flex-col gap-1">
            <span className="text-espresso-700">Current</span>
            <StatusBadge status={currentStatus} />
          </div>
          <span className="text-espresso-700 font-semibold">→</span>
          <div className="flex flex-col gap-1 items-end">
            <span className="text-espresso-700">New Status</span>
            <StatusBadge status={targetStatus} />
          </div>
        </div>

        <div className="mt-4">
          <label htmlFor="status-note" className="block text-xs font-semibold text-espresso-800 mb-1.5">
            Activity Note (optional)
          </label>
          <textarea
            id="status-note"
            rows={2}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="e.g., Pandit Ramesh Sharma assigned for morning muhurat"
            className="w-full px-3 py-2 text-sm bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500"
          />
        </div>

        <div className="mt-5 flex items-center justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="px-4 py-2 text-xs font-semibold rounded-xl border border-ivory-300 text-espresso-800 hover:bg-ivory-100"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={handleConfirm}
            disabled={submitting}
            className="px-4 py-2 text-xs font-semibold rounded-xl bg-saffron-600 hover:bg-saffron-700 disabled:opacity-60 text-white shadow-xs"
          >
            {submitting ? 'Updating...' : `Mark as ${targetStatus}`}
          </button>
        </div>
      </div>
    </div>
  );
}
