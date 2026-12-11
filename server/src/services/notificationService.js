const Notification = require('../models/Notification');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { sendAlertEmail } = require('./emailService');

const EMAIL_ALERT_TYPES = new Set(['RESOLVED', 'ESCALATED']);

async function dispatchEmailAlert(userId, type, message) {
  if (!EMAIL_ALERT_TYPES.has(type)) return;
  const recipient = await User.findById(userId).select('email name').lean();
  if (!recipient?.email) return;

  const subject =
    type === 'ESCALATED'
      ? '[NammaFix] Complaint SLA Escalation Alert'
      : '[NammaFix] Your Complaint Has Been Resolved';

  await sendAlertEmail({
    to: recipient.email,
    subject,
    text: `Hello ${recipient.name || 'Citizen'},\n\n${message}\n\nTrack progress at ${process.env.CLIENT_URL || 'http://localhost:5173'}/track`,
    html: `<p>Hello ${recipient.name || 'Citizen'},</p><p>${message}</p><p><a href="${process.env.CLIENT_URL || 'http://localhost:5173'}/track">Track on NammaFix</a></p>`,
  });
}

async function createNotification({ user, complaint, type, message }) {
  const notif = await Notification.create({ user, complaint, type, message });
  // Fire-and-forget email alert so SMTP latency never blocks API responses
  void dispatchEmailAlert(user, type, message).catch(() => {});
  return notif;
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
