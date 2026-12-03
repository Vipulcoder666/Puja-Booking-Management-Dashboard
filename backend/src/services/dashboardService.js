const { Booking, ALLOWED_STATUSES } = require('../models/Booking');

async function getDashboardStats() {
  const [result] = await Booking.aggregate([
    {
      $group: {
        _id: null,
        totalBookings: { $sum: 1 },
        pendingBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'Pending'] }, 1, 0] },
        },
        confirmedBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'Confirmed'] }, 1, 0] },
        },
        inProgressBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'In Progress'] }, 1, 0] },
        },
        completedBookings: {
          $sum: { $cond: [{ $eq: ['$status', 'Completed'] }, 1, 0] },
        },
        totalRevenue: { $sum: '$amount' },
      },
    },
  ]);

  if (!result) {
    return {
      totalBookings: 0,
      pendingBookings: 0,
      confirmedBookings: 0,
      inProgressBookings: 0,
      completedBookings: 0,
      totalRevenue: 0,
    };
  }

  return {
    totalBookings: result.totalBookings,
    pendingBookings: result.pendingBookings,
    confirmedBookings: result.confirmedBookings,
    inProgressBookings: result.inProgressBookings,
    completedBookings: result.completedBookings,
    totalRevenue: result.totalRevenue,
  };
}

async function getDashboardAnalytics() {
  const [trendsRaw, statusRaw] = await Promise.all([
    Booking.aggregate([
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          bookings: { $sum: 1 },
          revenue: { $sum: '$amount' },
        },
      },
      { $sort: { _id: 1 } },
      { $limit: 30 },
    ]),
    Booking.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          revenue: { $sum: '$amount' },
        },
      },
    ]),
  ]);

  const bookingTrends = trendsRaw.map((item) => ({
    date: item._id,
    bookings: item.bookings,
    revenue: item.revenue,
  }));

  const revenueTrends = trendsRaw.map((item) => ({
    date: item._id,
    revenue: item.revenue,
  }));

  const statusMap = new Map(statusRaw.map((s) => [s._id, s]));
  const statusDistribution = ALLOWED_STATUSES.map((status) => ({
    status,
    count: statusMap.get(status)?.count || 0,
    revenue: statusMap.get(status)?.revenue || 0,
  }));

  return {
    bookingTrends,
    revenueTrends,
    statusDistribution,
  };
}

module.exports = {
  getDashboardStats,
  getDashboardAnalytics,
};
