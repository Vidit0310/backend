const dashboardService = require("../services/dashboard.service");

const getDashboardStats = async (req, res, next) => {
  try {
    const dashboardData = await dashboardService.getDashboardStats();

    return res.status(200).json({
      success: true,
      data: dashboardData
    });

  } catch (error) {
    next(error);
  }
};

module.exports = { getDashboardStats };