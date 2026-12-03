'use client';

import React, { useState } from 'react';
import { Lock, Mail, ArrowRight, ShieldCheck, Sparkles } from 'lucide-react';
import { useAuth } from '@/components/ui/AuthContext';
import { useToast } from '@/components/ui/ToastContext';
import { ApiError } from '@/lib/api';

export default function LoginPage() {
  const { login } = useAuth();
  const { showToast } = useToast();

  const [email, setEmail] = useState('admin@aaradhyasetu.com');
  const [password, setPassword] = useState('Admin@123456');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      await login(email.trim(), password);
      showToast({
        type: 'success',
        title: 'Welcome back',
        description: 'Signed in to Aaradhya Setu Admin Dashboard.',
      });
    } catch (err) {
      const msg = err instanceof ApiError ? err.message : 'Unable to sign in. Please try again.';
      setError(msg);
      showToast({ type: 'error', title: 'Authentication failed', description: msg });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory-100 flex items-center justify-center p-4 sm:p-6">
      <div className="w-full max-w-4xl bg-white border border-ivory-300 rounded-3xl shadow-md overflow-hidden grid grid-cols-1 md:grid-cols-2">
        {/* Left Sacred Temple Visual Panel */}
        <div className="relative hidden md:flex flex-col justify-between p-8 text-white min-h-[520px]">
          <img
            src="/images/temple-hero.jpg"
            alt="Aaradhya Setu Sacred Temple Courtyard"
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-espresso-900/90 via-espresso-900/45 to-saffron-700/35" />

          <div className="relative z-10 flex items-center gap-3">
            <img
              src="/images/aaradhya-logo.jpg"
              alt="Aaradhya Setu"
              className="w-11 h-11 rounded-2xl object-cover border-2 border-gold-200 shadow-md"
            />
            <div>
              <p className="font-serif text-xl font-bold tracking-wide">Aaradhya Setu</p>
              <p className="text-[11px] uppercase tracking-widest text-gold-200">
                Spiritual Services Platform
              </p>
            </div>
          </div>

          <div className="relative z-10 space-y-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/25 text-xs font-medium text-gold-100">
              <Sparkles className="w-3.5 h-3.5 text-gold-200" />
              <span>120+ Partner Temples Across India</span>
            </span>
            <h2 className="font-serif text-3xl font-bold leading-snug">
              Sacred Sankalps, Chadhava & Vedic Pujas
            </h2>
            <p className="text-xs text-ivory-200 leading-relaxed">
              Manage online Puja bookings, assign verified Vedic Acharyas, track ritual status,
              and coordinate prasad dispatch from one unified temple desk.
            </p>
          </div>
        </div>

        {/* Right Login Form */}
        <div className="p-6 sm:p-10 flex flex-col justify-center">
          <div className="flex flex-col items-center md:items-start text-center md:text-left mb-7">
            <img
              src="/images/aaradhya-logo.jpg"
              alt="Aaradhya Setu Logo"
              className="w-12 h-12 rounded-2xl object-cover border border-gold-200 shadow-sm mb-3 md:hidden"
            />
            <h1 className="font-serif text-3xl font-bold text-espresso-900">Admin Sign In</h1>
            <p className="text-sm text-espresso-700 mt-1">
              Aaradhya Setu Puja Booking Management Portal
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-800">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="email" className="block text-xs font-semibold text-espresso-800 mb-1.5">
                Admin Email
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-espresso-700/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@aaradhyasetu.com"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-xs font-semibold text-espresso-800 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-espresso-700/60 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  id="password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-ivory-50 border border-ivory-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-2.5 px-4 rounded-xl bg-saffron-600 hover:bg-saffron-700 disabled:opacity-60 text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              {submitting ? (
                <span>Signing in...</span>
              ) : (
                <>
                  <span>Sign In to Dashboard</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-ivory-200 flex items-start gap-2.5 text-xs text-espresso-700 bg-ivory-50 p-3.5 rounded-xl">
            <ShieldCheck className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-espresso-900">Local Development Credentials</p>
              <p className="mt-0.5">Email: admin@aaradhyasetu.com</p>
              <p>Password: Admin@123456</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
