const asyncHandler = require('../utils/asyncHandler');
const notificationService = require('../services/notificationService');

const getNotifications = asyncHandler(async (req, res) => {
  const data = await notificationService.listUserNotifications(req.user._id);
  res.status(200).json({ success: true, data });
});

const markRead = asyncHandler(async (req, res) => {
  const notification = await notificationService.markAsRead(req.params.id, req.user._id);
  res.status(200).json({ success: true, data: { notification } });
});

const markAllRead = asyncHandler(async (req, res) => {
  await notificationService.markAllAsRead(req.user._id);
  res.status(200).json({ success: true, message: 'All notifications marked as read.' });
});

module.exports = {
  getNotifications,
  markRead,
  markAllRead,
};
