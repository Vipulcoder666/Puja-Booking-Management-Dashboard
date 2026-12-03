import { apiRequest } from '@/lib/api';
import { Booking, BookingStatus, BookingsQueryParams, PaginationMeta } from '@/types/booking';

interface BookingsListResponse {
  success: boolean;
  message: string;
  data: Booking[];
  meta: PaginationMeta;
}

interface SingleBookingResponse {
  success: boolean;
  message: string;
  data: Booking;
}

export async function fetchBookings(params: BookingsQueryParams = {}) {
  const res = await apiRequest<BookingsListResponse>('/bookings', {
    params: params as Record<string, string | number | undefined>,
  });
  return {
    bookings: res.data,
    pagination: res.meta,
  };
}

export async function fetchBookingById(id: string): Promise<Booking> {
  const res = await apiRequest<SingleBookingResponse>(`/bookings/${encodeURIComponent(id)}`);
  return res.data;
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus,
  note = ''
): Promise<Booking> {
  const res = await apiRequest<SingleBookingResponse>(`/bookings/${encodeURIComponent(id)}/status`, {
    method: 'PATCH',
    body: JSON.stringify({ status, note }),
  });
  return res.data;
}

export async function updateBookingDetails(
  id: string,
  payload: Partial<
    Pick<
      Booking,
      | 'devoteeName'
      | 'email'
      | 'phone'
      | 'gotra'
      | 'address'
      | 'scheduledDate'
      | 'specialInstructions'
      | 'paymentStatus'
    >
  >
): Promise<Booking> {
  const res = await apiRequest<SingleBookingResponse>(`/bookings/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function createBooking(payload: Record<string, unknown>): Promise<Booking> {
  const res = await apiRequest<SingleBookingResponse>('/bookings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
  return res.data;
}

export async function deleteBooking(id: string): Promise<void> {
  await apiRequest(`/bookings/${encodeURIComponent(id)}`, {
    method: 'DELETE',
  });
}
