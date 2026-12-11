const Complaint = require('../models/Complaint');
const Ward = require('../models/Ward');
const ApiError = require('../utils/ApiError');

const OPEN_STATUSES = ['SUBMITTED', 'ASSIGNED', 'IN_PROGRESS', 'REOPENED'];

/**
 * Computes admin-wide analytics: counts by status/category/ward,
 * average resolution hours, SLA breach %, and 30-day trend.
 */
async function getAdminAnalytics() {
  const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);

  const [byStatusRaw, byCategoryRaw, byWardRaw, resolutionStats, trendRaw, total, breached] =
    await Promise.all([
      Complaint.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]),
      Complaint.aggregate([{ $group: { _id: '$category', count: { $sum: 1 } } }]),
      Complaint.aggregate([
        { $group: { _id: '$ward', count: { $sum: 1 } } },
        {
          $lookup: {
            from: 'wards',
            localField: '_id',
            foreignField: '_id',
            as: 'wardDoc',
          },
        },
        { $unwind: { path: '$wardDoc', preserveNullAndEmptyArrays: true } },
        { $project: { name: '$wardDoc.name', count: 1 } },
        { $sort: { count: -1 } },
      ]),
      Complaint.aggregate([
        { $match: { resolvedAt: { $ne: null } } },
        {
          $project: {
            hours: { $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60] },
          },
        },
        { $group: { _id: null, avgHours: { $avg: '$hours' } } },
      ]),
      Complaint.aggregate([
        { $match: { createdAt: { $gte: thirtyDaysAgo } } },
        {
          $group: {
            _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
            count: { $sum: 1 },
          },
        },
        { $sort: { _id: 1 } },
      ]),
      Complaint.countDocuments(),
      Complaint.countDocuments({ isEscalated: true }),
    ]);

  const avgResolutionHours = resolutionStats[0]?.avgHours
    ? Number(resolutionStats[0].avgHours.toFixed(1))
    : 0;
  const slaBreachPct = total > 0 ? Number(((breached / total) * 100).toFixed(1)) : 0;

  return {
    total,
    breached,
    slaBreachPct,
    avgResolutionHours,
    byStatus: byStatusRaw.map((s) => ({ status: s._id, count: s.count })),
    byCategory: byCategoryRaw.map((c) => ({ category: c._id, count: c.count })),
    byWard: byWardRaw.map((w) => ({ ward: w.name || 'Unknown', count: w.count })),
    trend30Days: trendRaw.map((t) => ({ date: t._id, count: t.count })),
  };
}

/**
 * Computes own-ward KPI stats for a Ward Officer.
 */
async function getOfficerStats(wardId) {
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const now = new Date();

  const [openCount, overdueCount, resolvedThisWeek, resolutionStats] = await Promise.all([
    Complaint.countDocuments({ ward: wardId, status: { $in: OPEN_STATUSES } }),
    Complaint.countDocuments({
      ward: wardId,
      status: { $in: OPEN_STATUSES },
      slaDeadline: { $ne: null, $lt: now },
    }),
    Complaint.countDocuments({
      ward: wardId,
      status: { $in: ['RESOLVED', 'CLOSED'] },
      resolvedAt: { $gte: oneWeekAgo },
    }),
    Complaint.aggregate([
      { $match: { ward: wardId, resolvedAt: { $ne: null } } },
      {
        $project: {
          hours: { $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60] },
        },
      },
      { $group: { _id: null, avgHours: { $avg: '$hours' } } },
    ]),
  ]);

  return {
    openCount,
    overdueCount,
    resolvedThisWeek,
    avgResolutionHours: resolutionStats[0]?.avgHours
      ? Number(resolutionStats[0].avgHours.toFixed(1))
      : 0,
  };
}

/**
 * Public Ward Scorecard: per-ward total, resolved %, avg resolution hours,
 * SLA compliance %, and average citizen rating.
 */
async function getPublicScorecard() {
  const wards = await Ward.find().sort({ number: 1 }).lean();
  const agg = await Complaint.aggregate([
    {
      $group: {
        _id: '$ward',
        total: { $sum: 1 },
        resolvedCount: {
          $sum: { $cond: [{ $in: ['$status', ['RESOLVED', 'CLOSED']] }, 1, 0] },
        },
        breachedCount: {
          $sum: { $cond: ['$isEscalated', 1, 0] },
        },
        avgResolutionHours: {
          $avg: {
            $cond: [
              { $ne: ['$resolvedAt', null] },
              { $divide: [{ $subtract: ['$resolvedAt', '$createdAt'] }, 1000 * 60 * 60] },
              null,
            ],
          },
        },
        avgRating: { $avg: '$rating' },
      },
    },
  ]);

  const statsMap = new Map(agg.map((row) => [String(row._id), row]));

  return wards.map((w) => {
    const s = statsMap.get(String(w._id));
    const total = s?.total || 0;
    const resolvedCount = s?.resolvedCount || 0;
    const breachedCount = s?.breachedCount || 0;

    return {
      wardId: w._id,
      name: w.name,
      number: w.number,
      zone: w.zone,
      total,
      resolvedCount,
      resolvedPct: total > 0 ? Number(((resolvedCount / total) * 100).toFixed(1)) : 0,
      avgResolutionHours: s?.avgResolutionHours ? Number(s.avgResolutionHours.toFixed(1)) : 0,
      slaCompliancePct:
        total > 0 ? Number((((total - breachedCount) / total) * 100).toFixed(1)) : 100,
      avgRating: s?.avgRating ? Number(s.avgRating.toFixed(1)) : null,
    };
  });
}

async function getPublicStats() {
  const [totalComplaints, resolvedComplaints, totalWards] = await Promise.all([
    Complaint.countDocuments(),
    Complaint.countDocuments({ status: { $in: ['RESOLVED', 'CLOSED'] } }),
    Ward.countDocuments(),
  ]);

  return { totalComplaints, resolvedComplaints, totalWards };
}

/**
 * Public non-PII ticket lookup by human-readable ticketId (e.g. NF-2026-000001).
 */
async function getPublicTicketById(ticketId) {
  const normalized = String(ticketId || '').trim().toUpperCase();
  if (!normalized) {
    throw new ApiError(400, 'Ticket ID is required.');
  }

  const complaint = await Complaint.findOne({ ticketId: normalized })
    .populate('ward', 'name number zone')
    .populate('assignedTo', 'name')
    .select(
      'ticketId title description category status address location ward assignedTo images resolutionImages resolutionNote rejectionReason slaDeadline escalationLevel isEscalated upvoteCount rating history createdAt resolvedAt closedAt'
    )
    .lean();

  if (!complaint) {
    throw new ApiError(404, `No complaint found with ticket ID ${normalized}.`);
  }

  return complaint;
}

/**
 * Returns active complaint coordinates and priority intensity for the civic heatmap.
 */
async function getPublicHeatmap() {
  const complaints = await Complaint.find({
    status: { $nin: ['CLOSED', 'REJECTED'] },
    'location.coordinates.0': { $exists: true },
  })
    .select('ticketId title category status priorityScore location')
    .sort({ priorityScore: -1 })
    .limit(500)
    .lean();

  return complaints.map((c) => ({
    ticketId: c.ticketId,
    title: c.title,
    category: c.category,
    status: c.status,
    lat: c.location.coordinates[1],
    lng: c.location.coordinates[0],
    intensity: Number(Math.min(1, 0.35 + (c.priorityScore || 0) / 25).toFixed(2)),
  }));
}

module.exports = {
  getAdminAnalytics,
  getOfficerStats,
  getPublicScorecard,
  getPublicStats,
  getPublicTicketById,
  getPublicHeatmap,
};
