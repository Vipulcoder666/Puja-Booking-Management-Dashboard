import {
  BookOpenCheck,
  Clock3,
  CheckCircle2,
  Flame,
  Sparkles,
  IndianRupee,
} from 'lucide-react';
import { DashboardStats } from '@/types/booking';
import { formatINR } from '@/lib/formatters';

export function StatCards({
  stats,
  loading,
}: {
  stats: DashboardStats | null;
  loading: boolean;
}) {
  const cards = [
    {
      label: 'Total Bookings',
      value: stats?.totalBookings ?? 0,
      icon: BookOpenCheck,
      accent: 'bg-saffron-50 text-saffron-600 border-saffron-200/70',
    },
    {
      label: 'Pending Bookings',
      value: stats?.pendingBookings ?? 0,
      icon: Clock3,
      accent: 'bg-amber-50 text-amber-700 border-amber-200/70',
    },
    {
      label: 'Confirmed Bookings',
      value: stats?.confirmedBookings ?? 0,
      icon: CheckCircle2,
      accent: 'bg-blue-50 text-blue-700 border-blue-200/70',
    },
    {
      label: 'In Progress',
      value: stats?.inProgressBookings ?? 0,
      icon: Flame,
      accent: 'bg-purple-50 text-purple-700 border-purple-200/70',
    },
    {
      label: 'Completed Bookings',
      value: stats?.completedBookings ?? 0,
      icon: Sparkles,
      accent: 'bg-emerald-50 text-emerald-700 border-emerald-200/70',
    },
    {
      label: 'Total Revenue',
      value: formatINR(stats?.totalRevenue ?? 0),
      icon: IndianRupee,
      accent: 'bg-gold-100 text-gold-500 border-gold-200',
    },
  ];

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {Array.from({ length: 6 }).map((_, idx) => (
          <div
            key={idx}
            className="h-28 rounded-2xl bg-white border border-ivory-300 p-4 animate-pulse flex flex-col justify-between"
          >
            <div className="h-3 w-24 bg-ivory-200 rounded" />
            <div className="h-7 w-16 bg-ivory-200 rounded" />
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.label}
            className="bg-white border border-ivory-300 rounded-2xl p-4 shadow-xs hover:shadow-sm transition-shadow flex flex-col justify-between gap-3"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-espresso-700">{card.label}</span>
              <div
                className={`w-8 h-8 rounded-xl border flex items-center justify-center shrink-0 ${card.accent}`}
              >
                <Icon className="w-4 h-4" />
              </div>
            </div>
            <p className="text-2xl font-bold text-espresso-900 tracking-tight">{card.value}</p>
          </div>
        );
      })}
    </div>
  );
}
