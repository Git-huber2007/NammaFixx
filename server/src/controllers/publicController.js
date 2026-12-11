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

const trackTicket = asyncHandler(async (req, res) => {
  const complaint = await analyticsService.getPublicTicketById(req.params.ticketId);
  res.status(200).json({ success: true, data: { complaint } });
});

const getHeatmap = asyncHandler(async (req, res) => {
  const points = await analyticsService.getPublicHeatmap();
  res.status(200).json({ success: true, data: { points } });
});

module.exports = { getScorecard, getStats, trackTicket, getHeatmap };
