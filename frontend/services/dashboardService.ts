import { apiRequest } from '@/lib/api';
import { DashboardAnalytics, DashboardStats } from '@/types/booking';

interface StatsResponse {
  success: boolean;
  data: DashboardStats;
}

interface AnalyticsResponse {
  success: boolean;
  data: DashboardAnalytics;
}

export async function fetchDashboardStats(): Promise<DashboardStats> {
  const res = await apiRequest<StatsResponse>('/dashboard/stats');
  return res.data;
}

export async function fetchDashboardAnalytics(): Promise<DashboardAnalytics> {
  const res = await apiRequest<AnalyticsResponse>('/dashboard/analytics');
  return res.data;
}
