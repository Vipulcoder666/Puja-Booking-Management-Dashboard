'use client';

import React, { useState } from 'react';
import { X, Plus, Sparkles } from 'lucide-react';
import { createBooking } from '@/services/bookingService';
import { useToast } from '@/components/ui/ToastContext';
import { Booking, PaymentStatus } from '@/types/booking';
import { ApiError } from '@/lib/api';

const PUJA_PRESETS: Array<{ name: string; amount: number; description: string }> = [
  {
    name: 'Maha Mrityunjaya Jaap',
    amount: 11000,
    description: 'Vedic Maha Mrityunjaya Mantra chanting by certified Acharyas for health and longevity.',
  },
  {
    name: 'Rudrabhishek Puja',
    amount: 5100,
    description: 'Sacred Panchamrit Rudrabhishek with Ganga Jal and Belpatra offerings.',
  },
  {
    name: 'Satyanarayan Katha',
    amount: 3100,
    description: 'Traditional Satyanarayan Vrat Katha with Navgraha invocation and Purnahuti.',
  },
  {
    name: 'Ganesh Puja',
    amount: 2500,
    description: 'Ganapati Atharvashirsha Abhishek and Modak Naivedya for auspicious beginnings.',
  },
  {
    name: 'Navgraha Shanti Puja',
    amount: 7500,
    description: 'Nine-planet pacification ritual with Samidha Havan and Daan samagri.',
  },
  {
    name: 'Durga Saptashati Path',
    amount: 9100,
    description: 'Complete Chandi Path recitation with Devi Aarti and Havan.',
  },
  {
    name: 'Mahamrityunjaya Havan',
    amount: 8500,
    description: 'Sacred fire ritual with herbal ahutis and Mrityunjaya Mantra chanting.',
  },
];

interface CreateBookingModalProps {
  open: boolean;
  onClose: () => void;
  onCreated: (booking: Booking) => void;
}

export function CreateBookingModal({ open, onClose, onCreated }: CreateBookingModalProps) {
  const { showToast } = useToast();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const defaultDate = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10);

  const [form, setForm] = useState({
    devoteeName: '',
    email: '',
    phone: '',
    gotra: '',
    address: '',
    pujaName: PUJA_PRESETS[0].name,
    pujaDescription: PUJA_PRESETS[0].description,
    scheduledDate: defaultDate,
    amount: PUJA_PRESETS[0].amount,
    paymentMethod: 'UPI',
    paymentStatus: 'Paid' as PaymentStatus,
    offeringsText: 'Panchamrit, Belpatra, Prasad Box',
    specialInstructions: '',
  });

  if (!open) return null;

  const handlePujaChange = (pujaName: string) => {
    const preset = PUJA_PRESETS.find((p) => p.name === pujaName);
    setForm((prev) => ({
      ...prev,
      pujaName,
      amount: preset ? preset.amount : prev.amount,
      pujaDescription: preset ? preset.description : prev.pujaDescription,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      const selectedOfferings = form.offeringsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const created = await createBooking({
        devoteeName: form.devoteeName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        gotra: form.gotra.trim(),
        address: form.address.trim(),
        pujaName: form.pujaName,
        pujaDescription: form.pujaDescription.trim(),
        scheduledDate: new Date(form.scheduledDate).toISOString(),
        amount: Number(form.amount),
        paymentMethod: form.paymentMethod,
        paymentStatus: form.paymentStatus,
        selectedOfferings,
        specialInstructions: form.specialInstructions.trim(),
        status: 'Pending',
      });

      showToast({
        type: 'success',
        title: 'Booking Created',
        description: `${created.bookingId} saved to MongoDB.`,
      });
      onCreated(created);
      onClose();
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Failed to create booking';
      setError(msg);
      showToast({ type: 'error', title: 'Could not create booking', description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-espresso-900/45 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white border border-ivory-300 rounded-2xl shadow-xl max-w-2xl w-full p-6 my-8">
        <div className="flex items-center justify-between pb-3 border-b border-ivory-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-saffron-50 text-saffron-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-base font-bold text-espresso-900">Create New Puja Booking</h3>
              <p className="text-xs text-espresso-700">
                Record a devotee sankalp directly into MongoDB
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={submitting}
            className="p-1.5 rounded-lg text-espresso-700 hover:bg-ivory-100"
            aria-label="Close modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {error && (
          <div className="mt-3 p-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-4 space-y-4 text-sm">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-espresso-800 mb-1">
                Devotee Full Name *
              </label>
              <input
                type="text"
                required
                value={form.devoteeName}
                onChange={(e) => setForm({ ...form, devoteeName: e.target.value })}
                placeholder="e.g., Vipul Shrivastava"
                className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-espresso-800 mb-1">
                Phone Number *
              </label>
              <input
                type="text"
                required
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-espresso-800 mb-1">
                Email Address *
              </label>
              <input
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="devotee@example.in"
                className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-espresso-800 mb-1">
                Gotra (Optional)
              </label>
              <input
                type="text"
                value={form.gotra}
                onChange={(e) => setForm({ ...form, gotra: e.target.value })}
                placeholder="e.g., Kashyap"
                className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-espresso-800 mb-1">
                Select Puja *
              </label>
              <select
                value={form.pujaName}
                onChange={(e) => handlePujaChange(e.target.value)}
                className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30"
              >
                {PUJA_PRESETS.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-espresso-800 mb-1">
                Scheduled Date *
              </label>
              <input
                type="date"
                required
                value={form.scheduledDate}
                onChange={(e) => setForm({ ...form, scheduledDate: e.target.value })}
                className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-espresso-800 mb-1">
                Amount (INR) *
              </label>
              <input
                type="number"
                min={0}
                required
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) })}
                className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-espresso-800 mb-1">
                Payment Method
              </label>
              <select
                value={form.paymentMethod}
                onChange={(e) => setForm({ ...form, paymentMethod: e.target.value })}
                className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl"
              >
                <option value="UPI">UPI</option>
                <option value="Card">Card</option>
                <option value="NetBanking">NetBanking</option>
                <option value="Cash">Cash</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-espresso-800 mb-1">
                Payment Status
              </label>
              <select
                value={form.paymentStatus}
                onChange={(e) =>
                  setForm({ ...form, paymentStatus: e.target.value as PaymentStatus })
                }
                className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl"
              >
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-espresso-800 mb-1">
              Address (Optional)
            </label>
            <input
              type="text"
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              placeholder="City, State, Pincode for Prasad delivery"
              className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-espresso-800 mb-1">
              Selected Offerings (comma separated)
            </label>
            <input
              type="text"
              value={form.offeringsText}
              onChange={(e) => setForm({ ...form, offeringsText: e.target.value })}
              className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-espresso-800 mb-1">
              Special Instructions / Sankalp Note
            </label>
            <textarea
              rows={2}
              value={form.specialInstructions}
              onChange={(e) => setForm({ ...form, specialInstructions: e.target.value })}
              placeholder="Family members' names or preferred muhurat"
              className="w-full px-3 py-2 bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={submitting}
              className="px-4 py-2 text-xs font-semibold rounded-xl border border-ivory-300 text-espresso-800 hover:bg-ivory-100"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-saffron-600 hover:bg-saffron-700 disabled:opacity-60 text-white shadow-xs"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{submitting ? 'Creating...' : 'Create Booking'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
