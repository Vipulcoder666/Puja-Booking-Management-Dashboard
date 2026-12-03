const dashboardService = require('../services/dashboardService');
const { sendSuccess } = require('../utils/apiResponse');

async function getStats(_req, res, next) {
  try {
    const stats = await dashboardService.getDashboardStats();
    return sendSuccess(res, {
      message: 'Dashboard statistics fetched successfully',
      data: stats,
    });
  } catch (err) {
    next(err);
  }
}

async function getAnalytics(_req, res, next) {
  try {
    const analytics = await dashboardService.getDashboardAnalytics();
    return sendSuccess(res, {
      message: 'Dashboard analytics fetched successfully',
      data: analytics,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getStats,
  getAnalytics,
};
