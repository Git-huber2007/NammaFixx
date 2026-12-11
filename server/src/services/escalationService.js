const Complaint = require('../models/Complaint');
const User = require('../models/User');
const { calculateSlaDeadline } = require('../utils/sla');
const { calculatePriorityScore } = require('../utils/priority');
const { createNotification } = require('./notificationService');

const TERMINAL_STATUSES = ['RESOLVED', 'CLOSED', 'REJECTED'];

/**
 * Checks for open complaints past their slaDeadline, escalates them (max level 2),
 * notifies admins + assigned officer, pushes slaDeadline forward, and updates priorityScore.
 */
async function runEscalationCheck(now = new Date()) {
  const overdueComplaints = await Complaint.find({
    status: { $nin: TERMINAL_STATUSES },
    slaDeadline: { $ne: null, $lt: now },
  });

  if (overdueComplaints.length === 0) {
    return { escalatedCount: 0, checkedAt: now };
  }

  const admins = await User.find({ role: 'admin', isActive: true }).select('_id');
  let escalatedCount = 0;

  for (const complaint of overdueComplaints) {
    if (complaint.escalationLevel < 2) {
      complaint.escalationLevel += 1;
    }
    complaint.isEscalated = true;

    const note = `SLA breached. Auto-escalated to Level ${complaint.escalationLevel}.`;
    complaint.history.push({
      status: 'ESCALATED',
      note,
      by: complaint.assignedTo || complaint.createdBy,
      role: 'system',
      at: now,
    });

    // Push SLA deadline forward by another category window so it won't re-escalate every 15 min
    complaint.slaDeadline = calculateSlaDeadline(complaint.category, now);
    complaint.priorityScore = calculatePriorityScore(complaint, now);
    await complaint.save();
    escalatedCount += 1;

    // Notify Admins and assigned Ward Officer
    const recipientIds = new Set(admins.map((a) => String(a._id)));
    if (complaint.assignedTo) {
      recipientIds.add(String(complaint.assignedTo));
    }

    const message = `${complaint.ticketId} (${complaint.title}) escalated to Level ${complaint.escalationLevel}.`;
    await Promise.all(
      Array.from(recipientIds).map((userId) =>
        createNotification({
          user: userId,
          complaint: complaint._id,
          type: 'ESCALATED',
          message,
        })
      )
    );
  }

  return { escalatedCount, checkedAt: now };
}

/**
 * Auto-closes RESOLVED complaints if the citizen has not responded within 7 days.
 */
async function runAutoCloseCheck(now = new Date()) {
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const staleResolved = await Complaint.find({
    status: 'RESOLVED',
    resolvedAt: { $ne: null, $lte: sevenDaysAgo },
  });

  for (const complaint of staleResolved) {
    complaint.status = 'CLOSED';
    complaint.closedAt = now;
    complaint.history.push({
      status: 'CLOSED',
      note: 'Auto-closed after 7 days with no citizen response.',
      by: complaint.createdBy,
      role: 'system',
      at: now,
    });
    await complaint.save();
  }

  return { autoClosedCount: staleResolved.length, checkedAt: now };
}

module.exports = {
  runEscalationCheck,
  runAutoCloseCheck,
};
