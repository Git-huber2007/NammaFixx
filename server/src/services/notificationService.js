const Notification = require('../models/Notification');
const ApiError = require('../utils/ApiError');

async function createNotification({ user, complaint, type, message }) {
  return Notification.create({ user, complaint, type, message });
}

async function listUserNotifications(userId) {
  const [items, unreadCount] = await Promise.all([
    Notification.find({ user: userId })
      .populate('complaint', 'ticketId title status')
      .sort({ createdAt: -1 })
      .limit(20),
    Notification.countDocuments({ user: userId, isRead: false }),
  ]);

  return { items, unreadCount };
}

async function markAsRead(notificationId, userId) {
  const notif = await Notification.findOneAndUpdate(
    { _id: notificationId, user: userId },
    { isRead: true },
    { new: true }
  );
  if (!notif) {
    throw new ApiError(404, 'Notification not found.');
  }
  return notif;
}

async function markAllAsRead(userId) {
  await Notification.updateMany({ user: userId, isRead: false }, { isRead: true });
}

module.exports = {
  createNotification,
  listUserNotifications,
  markAsRead,
  markAllAsRead,
};
