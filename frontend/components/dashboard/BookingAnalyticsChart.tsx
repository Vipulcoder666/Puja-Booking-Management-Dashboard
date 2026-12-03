'use client';

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  Cell,
} from 'recharts';
import { DashboardAnalytics } from '@/types/booking';
import { formatINR } from '@/lib/formatters';

const STATUS_BAR_COLORS: Record<string, string> = {
  Pending: '#D97706',
  Confirmed: '#2563EB',
  'In Progress': '#7C3AED',
  Completed: '#059669',
};

export function BookingAnalyticsChart({
  analytics,
  loading,
}: {
  analytics: DashboardAnalytics | null;
  loading: boolean;
}) {
  if (loading) {
    return (
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 h-80 bg-white border border-ivory-300 rounded-2xl p-5 animate-pulse" />
        <div className="h-80 bg-white border border-ivory-300 rounded-2xl p-5 animate-pulse" />
      </div>
    );
  }

  const trends = (analytics?.bookingTrends || []).map((pt) => ({
    ...pt,
    shortDate: pt.date.slice(5),
  }));

  const statusDistribution = analytics?.statusDistribution || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
      {/* Booking & Revenue Trends */}
      <div className="lg:col-span-2 bg-white border border-ivory-300 rounded-2xl p-5 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
          <div>
            <h2 className="text-base font-bold text-espresso-900">Booking & Revenue Trends</h2>
            <p className="text-xs text-espresso-700">
              Daily booking volume and dakshina revenue over recent dates
            </p>
          </div>
          <span className="text-xs font-medium px-2.5 py-1 rounded-full bg-saffron-50 text-saffron-700 border border-saffron-200 self-start">
            Live MongoDB Aggregation
          </span>
        </div>

        <div className="h-64 w-full">
          {trends.length === 0 ? (
            <div className="h-full flex items-center justify-center text-sm text-espresso-700">
              No trend data available yet.
            </div>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trends} margin={{ top: 10, right: 12, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="saffronGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#C85A17" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#C85A17" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#EFE6D8" vertical={false} />
                <XAxis
                  dataKey="shortDate"
                  tick={{ fontSize: 11, fill: '#5C4A3E' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  allowDecimals={false}
                  tick={{ fontSize: 11, fill: '#5C4A3E' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E8DFD1',
                    borderRadius: '12px',
                    fontSize: '12px',
                  }}
                  formatter={(value: number, name: string) => [
                    name === 'revenue' ? formatINR(value) : value,
                    name === 'revenue' ? 'Revenue' : 'Bookings',
                  ]}
                  labelFormatter={(label) => `Date: ${label}`}
                />
                <Area
                  type="monotone"
                  dataKey="bookings"
                  stroke="#C85A17"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#saffronGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>
      </div>

      {/* Status Distribution */}
      <div className="bg-white border border-ivory-300 rounded-2xl p-5 shadow-xs flex flex-col">
        <div className="mb-4">
          <h2 className="text-base font-bold text-espresso-900">Status Distribution</h2>
          <p className="text-xs text-espresso-700">Current bookings across ritual stages</p>
        </div>

        <div className="h-64 w-full flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={statusDistribution}
              layout="vertical"
              margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#EFE6D8" horizontal={false} />
              <XAxis
                type="number"
                allowDecimals={false}
                tick={{ fontSize: 11, fill: '#5C4A3E' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                type="category"
                dataKey="status"
                width={82}
                tick={{ fontSize: 11, fill: '#3D312A', fontWeight: 500 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#FFFFFF',
                  borderColor: '#E8DFD1',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
                formatter={(value: number) => [`${value} bookings`, 'Count']}
              />
              <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={22}>
                {statusDistribution.map((entry) => (
                  <Cell
                    key={entry.status}
                    fill={STATUS_BAR_COLORS[entry.status] || '#C85A17'}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
