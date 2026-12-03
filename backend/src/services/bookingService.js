const mongoose = require('mongoose');
const { Booking, ALLOWED_STATUSES } = require('../models/Booking');
const AppError = require('../utils/AppError');

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function generateBookingId() {
  const year = new Date().getFullYear();
  const count = await Booking.countDocuments();
  const randomSuffix = Math.floor(100 + Math.random() * 900);
  return `ASB-${year}-${String(count + 1).padStart(4, '0')}-${randomSuffix}`;
}

async function findBookingOrThrow(id) {
  let booking = null;
  if (mongoose.Types.ObjectId.isValid(id)) {
    booking = await Booking.findById(id);
  }
  if (!booking) {
    booking = await Booking.findOne({ bookingId: String(id).toUpperCase() });
  }
  if (!booking) {
    throw new AppError('Booking not found', 404);
  }
  return booking;
}

async function listBookings({
  page = 1,
  limit = 10,
  search = '',
  status = 'All',
  startDate = '',
  endDate = '',
  sortBy = 'createdAt',
  sortOrder = 'desc',
}) {
  const filter = {};

  if (search) {
    const safeSearch = escapeRegex(search.trim());
    const regex = new RegExp(safeSearch, 'i');
    filter.$or = [
      { bookingId: regex },
      { devoteeName: regex },
      { pujaName: regex },
    ];
  }

  if (status && status !== 'All') {
    if (!ALLOWED_STATUSES.includes(status)) {
      throw new AppError('Invalid status filter', 400);
    }
    filter.status = status;
  }

  if (startDate || endDate) {
    filter.createdAt = {};
    if (startDate) {
      const start = new Date(startDate);
      if (Number.isNaN(start.getTime())) {
        throw new AppError('Invalid startDate format', 400);
      }
      start.setHours(0, 0, 0, 0);
      filter.createdAt.$gte = start;
    }
    if (endDate) {
      const end = new Date(endDate);
      if (Number.isNaN(end.getTime())) {
        throw new AppError('Invalid endDate format', 400);
      }
      end.setHours(23, 59, 59, 999);
      filter.createdAt.$lte = end;
    }
  }

  const sortDirection = sortOrder === 'asc' ? 1 : -1;
  const sort = { [sortBy]: sortDirection };
  const skip = (page - 1) * limit;

  const [bookings, total] = await Promise.all([
    Booking.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Booking.countDocuments(filter),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return {
    bookings,
    pagination: {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    },
  };
}

async function getBookingById(id) {
  return findBookingOrThrow(id);
}

async function createBooking(payload, adminName = 'System') {
  const bookingId = payload.bookingId
    ? payload.bookingId.toUpperCase()
    : await generateBookingId();

  const initialStatus = payload.status || 'Pending';

  const booking = await Booking.create({
    ...payload,
    bookingId,
    status: initialStatus,
    statusHistory: [
      {
        status: initialStatus,
        changedAt: new Date(),
        changedBy: adminName,
        note: 'Booking created',
      },
    ],
  });

  return booking;
}

async function updateBooking(id, payload) {
  const booking = await findBookingOrThrow(id);
  Object.assign(booking, payload);
  await booking.save();
  return booking;
}

async function updateBookingStatus(id, newStatus, note = '', adminName = 'Admin') {
  if (!ALLOWED_STATUSES.includes(newStatus)) {
    throw new AppError(`Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`, 400);
  }

  const booking = await findBookingOrThrow(id);

  if (booking.status === newStatus) {
    throw new AppError(`Booking is already marked as "${newStatus}"`, 400);
  }

  booking.status = newStatus;
  booking.statusHistory.push({
    status: newStatus,
    changedAt: new Date(),
    changedBy: adminName,
    note: note || `Status updated to ${newStatus}`,
  });

  await booking.save();
  return booking;
}

async function deleteBooking(id) {
  const booking = await findBookingOrThrow(id);
  await booking.deleteOne();
  return { deletedId: booking.bookingId };
}

module.exports = {
  listBookings,
  getBookingById,
  createBooking,
  updateBooking,
  updateBookingStatus,
  deleteBooking,
};
