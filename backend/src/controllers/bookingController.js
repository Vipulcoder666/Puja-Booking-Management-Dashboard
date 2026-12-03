const bookingService = require('../services/bookingService');
const { sendSuccess } = require('../utils/apiResponse');

async function getBookings(req, res, next) {
  try {
    const result = await bookingService.listBookings(req.query);
    return sendSuccess(res, {
      message: 'Bookings fetched successfully',
      data: result.bookings,
      meta: result.pagination,
    });
  } catch (err) {
    next(err);
  }
}

async function getBookingById(req, res, next) {
  try {
    const booking = await bookingService.getBookingById(req.params.id);
    return sendSuccess(res, {
      message: 'Booking details fetched successfully',
      data: booking,
    });
  } catch (err) {
    next(err);
  }
}

async function createBooking(req, res, next) {
  try {
    const adminName = req.admin?.name || 'Admin';
    const booking = await bookingService.createBooking(req.body, adminName);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Booking created successfully',
      data: booking,
    });
  } catch (err) {
    next(err);
  }
}

async function updateBooking(req, res, next) {
  try {
    const booking = await bookingService.updateBooking(req.params.id, req.body);
    return sendSuccess(res, {
      message: 'Booking updated successfully',
      data: booking,
    });
  } catch (err) {
    next(err);
  }
}

async function updateBookingStatus(req, res, next) {
  try {
    const adminName = req.admin?.name || 'Admin';
    const { status, note } = req.body;
    const booking = await bookingService.updateBookingStatus(
      req.params.id,
      status,
      note,
      adminName
    );
    return sendSuccess(res, {
      message: `Booking status updated to ${status}`,
      data: booking,
    });
  } catch (err) {
    next(err);
  }
}

async function deleteBooking(req, res, next) {
  try {
    const result = await bookingService.deleteBooking(req.params.id);
    return sendSuccess(res, {
      message: 'Booking deleted successfully',
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getBookings,
  getBookingById,
  createBooking,
  updateBooking,
  updateBookingStatus,
  deleteBooking,
};
