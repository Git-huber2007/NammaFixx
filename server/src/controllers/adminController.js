const asyncHandler = require('../utils/asyncHandler');
const adminService = require('../services/adminService');
const escalationService = require('../services/escalationService');
const analyticsService = require('../services/analyticsService');

const getWards = asyncHandler(async (req, res) => {
  const wards = await adminService.listWards();
  res.status(200).json({ success: true, data: { wards } });
});

const createWard = asyncHandler(async (req, res) => {
  const ward = await adminService.createWard(req.body);
  res.status(201).json({ success: true, message: 'Ward created.', data: { ward } });
});

const updateWard = asyncHandler(async (req, res) => {
  const ward = await adminService.updateWard(req.params.id, req.body);
  res.status(200).json({ success: true, message: 'Ward updated.', data: { ward } });
});

const getOfficers = asyncHandler(async (req, res) => {
  const officers = await adminService.listOfficers();
  res.status(200).json({ success: true, data: { officers } });
});

const createOfficer = asyncHandler(async (req, res) => {
  const officer = await adminService.createOfficer(req.body);
  res.status(201).json({ success: true, message: 'Ward Officer created.', data: { officer } });
});

const updateUserStatus = asyncHandler(async (req, res) => {
  const user = await adminService.setUserStatus(req.params.id, req.body.isActive, req.user._id);
  res.status(200).json({
    success: true,
    message: `User ${user.isActive ? 'activated' : 'deactivated'}.`,
    data: { user },
  });
});

const runEscalation = asyncHandler(async (req, res) => {
  const result = await escalationService.runEscalationCheck();
  res.status(200).json({
    success: true,
    message: `Escalation check complete: ${result.escalatedCount} complaint(s) escalated.`,
    data: result,
  });
});

const getAnalytics = asyncHandler(async (req, res) => {
  const analytics = await analyticsService.getAdminAnalytics();
  res.status(200).json({ success: true, data: analytics });
});

module.exports = {
  getWards,
  createWard,
  updateWard,
  getOfficers,
  createOfficer,
  updateUserStatus,
  runEscalation,
  getAnalytics,
};
