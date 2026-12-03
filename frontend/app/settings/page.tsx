'use client';

import React, { Suspense } from 'react';
import { ShieldCheck, Server, Database, User } from 'lucide-react';
import { DashboardShell } from '@/components/layout/DashboardShell';
import { useAuth } from '@/components/ui/AuthContext';

function SettingsContent() {
  const { admin } = useAuth();
  const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000/api';

  return (
    <DashboardShell
      title="Settings"
      subtitle="Admin profile and Aaradhya Setu platform configuration"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-ivory-300 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-ivory-200">
            <User className="w-4 h-4 text-saffron-600" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-espresso-800">
              Admin Account
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-espresso-700">Name</p>
              <p className="font-semibold text-espresso-900">{admin?.name}</p>
            </div>
            <div>
              <p className="text-xs text-espresso-700">Email</p>
              <p className="font-semibold text-espresso-900">{admin?.email}</p>
            </div>
            <div>
              <p className="text-xs text-espresso-700">Role</p>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-saffron-50 border border-saffron-200 text-xs font-semibold text-saffron-700 capitalize">
                <ShieldCheck className="w-3.5 h-3.5" />
                {admin?.role}
              </span>
            </div>
          </div>
        </div>

        <div className="bg-white border border-ivory-300 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center gap-2.5 pb-3 border-b border-ivory-200">
            <Server className="w-4 h-4 text-saffron-600" />
            <h2 className="text-sm font-bold uppercase tracking-wider text-espresso-800">
              System Integration
            </h2>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs text-espresso-700">Backend REST API</p>
              <p className="font-mono text-xs bg-ivory-50 px-3 py-2 rounded-xl border border-ivory-200 mt-1">
                {apiUrl}
              </p>
            </div>
            <div className="flex items-start gap-2.5 pt-1 text-xs text-espresso-700">
              <Database className="w-4 h-4 text-gold-500 shrink-0 mt-0.5" />
              <p>
                All bookings, status transitions, and analytics are persisted in MongoDB and
                validated with Zod schemas on the Express server.
              </p>
            </div>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}

export default function SettingsPage() {
  return (
    <Suspense fallback={null}>
      <SettingsContent />
    </Suspense>
  );
}
