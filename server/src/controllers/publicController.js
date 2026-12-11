const asyncHandler = require('../utils/asyncHandler');
const analyticsService = require('../services/analyticsService');

const getScorecard = asyncHandler(async (req, res) => {
  const scorecard = await analyticsService.getPublicScorecard();
  res.status(200).json({ success: true, data: { scorecard } });
});

const getStats = asyncHandler(async (req, res) => {
  const stats = await analyticsService.getPublicStats();
  res.status(200).json({ success: true, data: stats });
});

module.exports = { getScorecard, getStats };
