const { z } = require('zod');
const { ALLOWED_STATUSES, ALLOWED_PAYMENT_STATUSES } = require('../models/Booking');

const createBookingSchema = z.object({
  bookingId: z.string().trim().min(3).max(30).optional(),
  devoteeName: z.string().trim().min(2, 'Devotee name must be at least 2 characters').max(120),
  email: z.string().trim().email('Valid email is required').max(160),
  phone: z.string().trim().min(7, 'Valid phone number is required').max(20),
  gotra: z.string().trim().max(80).optional().default(''),
  address: z.string().trim().max(300).optional().default(''),
  pujaName: z.string().trim().min(2, 'Puja name is required').max(150),
  pujaDescription: z.string().trim().max(1000).optional().default(''),
  scheduledDate: z.coerce.date({ invalid_type_error: 'Valid scheduled date is required' }),
  amount: z.coerce.number().min(0, 'Amount must be non-negative'),
  paymentStatus: z.enum(ALLOWED_PAYMENT_STATUSES).optional().default('Paid'),
  paymentMethod: z.string().trim().max(60).optional().default('UPI'),
  transactionReference: z.string().trim().max(120).optional().default(''),
  selectedOfferings: z.array(z.string().trim().max(100)).optional().default([]),
  specialInstructions: z.string().trim().max(500).optional().default(''),
  status: z.enum(ALLOWED_STATUSES).optional().default('Pending'),
});

const updateBookingSchema = z
  .object({
    devoteeName: z.string().trim().min(2).max(120).optional(),
    email: z.string().trim().email().max(160).optional(),
    phone: z.string().trim().min(7).max(20).optional(),
    gotra: z.string().trim().max(80).optional(),
    address: z.string().trim().max(300).optional(),
    pujaName: z.string().trim().min(2).max(150).optional(),
    pujaDescription: z.string().trim().max(1000).optional(),
    scheduledDate: z.coerce.date().optional(),
    amount: z.coerce.number().min(0).optional(),
    paymentStatus: z.enum(ALLOWED_PAYMENT_STATUSES).optional(),
    paymentMethod: z.string().trim().max(60).optional(),
    transactionReference: z.string().trim().max(120).optional(),
    selectedOfferings: z.array(z.string().trim().max(100)).optional(),
    specialInstructions: z.string().trim().max(500).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one editable field must be provided',
  });

const updateStatusSchema = z.object({
  status: z.enum(ALLOWED_STATUSES, {
    errorMap: () => ({
      message: `Status must be one of: ${ALLOWED_STATUSES.join(', ')}`,
    }),
  }),
  note: z.string().trim().max(300).optional().default(''),
});

const listBookingsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce.number().int().min(1).max(100).optional().default(10),
  search: z.string().trim().max(120).optional().default(''),
  status: z.enum(['All', ...ALLOWED_STATUSES]).optional().default('All'),
  startDate: z.string().trim().optional().default(''),
  endDate: z.string().trim().optional().default(''),
  sortBy: z.enum(['createdAt', 'scheduledDate', 'amount', 'devoteeName']).optional().default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).optional().default('desc'),
});

module.exports = {
  createBookingSchema,
  updateBookingSchema,
  updateStatusSchema,
  listBookingsQuerySchema,
};
