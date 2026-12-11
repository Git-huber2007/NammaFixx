const asyncHandler = require('../utils/asyncHandler');
const analyticsService = require('../services/analyticsService');

const getStats = asyncHandler(async (req, res) => {
  const stats = await analyticsService.getOfficerStats(req.user.ward);
  res.status(200).json({ success: true, data: stats });
});

module.exports = { getStats };
