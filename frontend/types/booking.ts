export type BookingStatus = 'Pending' | 'Confirmed' | 'In Progress' | 'Completed';

export type PaymentStatus = 'Paid' | 'Pending' | 'Failed' | 'Refunded';

export interface StatusHistoryItem {
  status: BookingStatus;
  changedAt: string;
  changedBy: string;
  note: string;
}

export interface Booking {
  _id: string;
  bookingId: string;
  devoteeName: string;
  email: string;
  phone: string;
  gotra?: string;
  address?: string;
  pujaName: string;
  pujaDescription?: string;
  scheduledDate: string;
  amount: number;
  paymentStatus: PaymentStatus;
  paymentMethod: string;
  transactionReference?: string;
  selectedOfferings: string[];
  specialInstructions?: string;
  status: BookingStatus;
  statusHistory: StatusHistoryItem[];
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPrevPage: boolean;
}

export interface BookingsQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: 'All' | BookingStatus;
  startDate?: string;
  endDate?: string;
  sortBy?: 'createdAt' | 'scheduledDate' | 'amount' | 'devoteeName';
  sortOrder?: 'asc' | 'desc';
}

export interface DashboardStats {
  totalBookings: number;
  pendingBookings: number;
  confirmedBookings: number;
  inProgressBookings: number;
  completedBookings: number;
  totalRevenue: number;
}

export interface TrendPoint {
  date: string;
  bookings: number;
  revenue: number;
}

export interface StatusDistributionItem {
  status: BookingStatus;
  count: number;
  revenue: number;
}

export interface DashboardAnalytics {
  bookingTrends: TrendPoint[];
  revenueTrends: { date: string; revenue: number }[];
  statusDistribution: StatusDistributionItem[];
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
}
