const Complaint = require('../models/Complaint');
const Comment = require('../models/Comment');
const Ward = require('../models/Ward');
const User = require('../models/User');
const ApiError = require('../utils/ApiError');
const { assertTransition } = require('../utils/statusMachine');
const { calculateSlaDeadline } = require('../utils/sla');
const { calculatePriorityScore } = require('../utils/priority');
const { generateTicketId } = require('../utils/ticketId');
const { uploadImages } = require('../config/cloudinary');

/**
 * Resolves the ward for a complaint: uses explicit wardId if provided,
 * otherwise finds the nearest Bangalore ward by GeoJSON centroid.
 */
async function resolveWard(lng, lat, wardId) {
  if (wardId) {
    const ward = await Ward.findById(wardId);
    if (!ward) throw new ApiError(404, 'Selected ward not found.');
    return ward;
  }

  const nearestWard = await Ward.findOne({
    centroid: {
      $near: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
      },
    },
  });

  if (!nearestWard) {
    throw new ApiError(400, 'No ward found near these coordinates. Please contact admin.');
  }
  return nearestWard;
}

/**
 * Creates a new complaint, uploads optional photos, auto-assigns to the ward's officer,
 * and initializes SLA deadline and history.
 */
async function createComplaint({ title, description, category, lng, lat, address, wardId }, files, user) {
  const ward = await resolveWard(lng, lat, wardId);
  const uploadedImages = await uploadImages(files, 'nammafix/complaints');
  const ticketId = await generateTicketId();
  const now = new Date();

  let assignedTo = null;
  if (ward.officer) {
    const officer = await User.findOne({ _id: ward.officer, role: 'officer', isActive: true });
    if (officer) {
      assignedTo = officer._id;
    }
  }

  const status = assignedTo ? 'ASSIGNED' : 'SUBMITTED';
  const slaDeadline = assignedTo ? calculateSlaDeadline(category, now) : null;

  const history = [
    {
      status: 'SUBMITTED',
      note: 'Complaint submitted by citizen.',
      by: user._id,
      role: user.role,
      at: now,
    },
  ];

  if (assignedTo) {
    history.push({
      status: 'ASSIGNED',
      note: `Auto-assigned to ${ward.name} Ward Officer.`,
      by: user._id,
      role: 'system',
      at: now,
    });
  }

  const complaint = await Complaint.create({
    ticketId,
    title,
    description,
    category,
    location: {
      type: 'Point',
      coordinates: [Number(lng), Number(lat)],
    },
    address: address || '',
    ward: ward._id,
    images: uploadedImages,
    createdBy: user._id,
    assignedTo,
    status,
    slaDeadline,
    priorityScore: 0,
    history,
  });

  return Complaint.findById(complaint._id)
    .populate('ward', 'name number zone')
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email');
}

/**
 * Role-scoped paginated complaint list with filters and sorting.
 */
async function listComplaints(query, user) {
  const page = Math.max(1, Number(query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(query.limit) || 10));
  const skip = (page - 1) * limit;

  const filter = {};

  // Role scoping
  if (user.role === 'citizen') {
    filter.createdBy = user._id;
  } else if (user.role === 'officer') {
    filter.ward = user.ward;
  } else if (user.role === 'admin' && query.ward) {
    filter.ward = query.ward;
  }

  if (query.status) filter.status = query.status;
  if (query.category) filter.category = query.category;
  if (query.isEscalated === 'true') filter.isEscalated = true;

  if (query.search) {
    const regex = new RegExp(query.search.trim(), 'i');
    filter.$or = [{ title: regex }, { ticketId: regex }, { address: regex }];
  }

  let sortOption = { createdAt: -1 };
  if (query.sort === 'priority') {
    sortOption = { priorityScore: -1, createdAt: -1 };
  } else if (query.sort === 'oldest') {
    sortOption = { createdAt: 1 };
  } else if (query.sort === 'escalated') {
    sortOption = { escalationLevel: -1, createdAt: 1 };
  }

  const [items, total] = await Promise.all([
    Complaint.find(filter)
      .populate('ward', 'name number zone')
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email')
      .sort(sortOption)
      .skip(skip)
      .limit(limit),
    Complaint.countDocuments(filter),
  ]);

  return {
    items,
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
  };
}

/**
 * Fetches a single complaint and enforces ownership/ward RBAC.
 */
async function getComplaintById(complaintId, user) {
  const complaint = await Complaint.findById(complaintId)
    .populate('ward', 'name number zone')
    .populate('assignedTo', 'name email phone')
    .populate('createdBy', 'name email phone')
    .populate('history.by', 'name role');

  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  const isOwner = String(complaint.createdBy._id) === String(user._id);
  const isWardOfficer =
    user.role === 'officer' && String(complaint.ward._id) === String(user.ward);
  const isAdmin = user.role === 'admin';

  if (!isOwner && !isWardOfficer && !isAdmin) {
    throw new ApiError(403, 'You do not have permission to view this complaint.');
  }

  return complaint;
}

/**
 * Ensures the user is the ward officer for this complaint or an admin.
 */
function assertOfficerOrAdminAccess(complaint, user) {
  if (user.role === 'admin') return;
  if (user.role === 'officer' && String(complaint.ward) === String(user.ward)) return;
  throw new ApiError(403, 'You can only update complaints assigned to your ward.');
}

/**
 * Updates complaint status (e.g. IN_PROGRESS or REJECTED) with state-machine validation.
 */
async function updateComplaintStatus(complaintId, { status, note }, user) {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  assertOfficerOrAdminAccess(complaint, user);

  if (status === 'RESOLVED') {
    throw new ApiError(400, 'Resolving a complaint requires uploading at least 1 after photo.');
  }

  assertTransition(complaint.status, status);

  if (status === 'REJECTED') {
    if (!note || !note.trim()) {
      throw new ApiError(400, 'A rejection reason is required.');
    }
    complaint.rejectionReason = note.trim();
  }

  complaint.status = status;
  complaint.history.push({
    status,
    note: (note || '').trim() || `Status updated to ${status}.`,
    by: user._id,
    role: user.role,
    at: new Date(),
  });

  await complaint.save();
  return getComplaintById(complaint._id, user);
}

/**
 * Resolves an IN_PROGRESS complaint with mandatory after photos and resolution note.
 */
async function resolveComplaint(complaintId, { note }, files, user) {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  assertOfficerOrAdminAccess(complaint, user);
  assertTransition(complaint.status, 'RESOLVED');

  if (!files || files.length === 0) {
    throw new ApiError(400, 'At least 1 after photo is required to resolve a complaint.');
  }

  if (!note || !note.trim()) {
    throw new ApiError(400, 'A resolution note is required.');
  }

  const uploadedAfterPhotos = await uploadImages(files, 'nammafix/resolutions');
  const now = new Date();

  complaint.resolutionImages.push(...uploadedAfterPhotos);
  complaint.resolutionNote = note.trim();
  complaint.status = 'RESOLVED';
  complaint.resolvedAt = now;
  complaint.history.push({
    status: 'RESOLVED',
    note: note.trim(),
    by: user._id,
    role: user.role,
    at: now,
  });

  await complaint.save();
  return getComplaintById(complaint._id, user);
}

/**
 * Admin-only: manually assign or reassign a complaint to an active officer.
 */
async function assignComplaint(complaintId, officerId, adminUser) {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  const officer = await User.findOne({ _id: officerId, role: 'officer', isActive: true });
  if (!officer) {
    throw new ApiError(404, 'Active ward officer not found.');
  }

  if (complaint.status === 'SUBMITTED') {
    assertTransition('SUBMITTED', 'ASSIGNED');
    complaint.status = 'ASSIGNED';
  }

  complaint.assignedTo = officer._id;
  if (!complaint.slaDeadline) {
    complaint.slaDeadline = calculateSlaDeadline(complaint.category, new Date());
  }

  complaint.history.push({
    status: complaint.status,
    note: `Assigned to ${officer.name} by Admin.`,
    by: adminUser._id,
    role: adminUser.role,
    at: new Date(),
  });

  await complaint.save();
  return getComplaintById(complaint._id, adminUser);
}

/**
 * Lists comments on a complaint after verifying participant access.
 */
async function listComments(complaintId, user) {
  await getComplaintById(complaintId, user);
  return Comment.find({ complaint: complaintId })
    .populate('author', 'name role')
    .sort({ createdAt: 1 });
}

/**
 * Adds a comment from a valid participant (citizen owner, ward officer, or admin).
 */
async function addComment(complaintId, text, user) {
  await getComplaintById(complaintId, user);
  const comment = await Comment.create({
    complaint: complaintId,
    author: user._id,
    role: user.role,
    text: text.trim(),
  });

  return Comment.findById(comment._id).populate('author', 'name role');
}

/**
 * Citizen owner confirms fix and closes a RESOLVED complaint with optional 1-5 rating.
 */
async function closeComplaint(complaintId, { rating }, user) {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  if (String(complaint.createdBy) !== String(user._id)) {
    throw new ApiError(403, 'Only the citizen who reported this complaint can close it.');
  }

  assertTransition(complaint.status, 'CLOSED');

  const now = new Date();
  complaint.status = 'CLOSED';
  complaint.closedAt = now;
  if (rating !== undefined && rating !== null) {
    complaint.rating = Number(rating);
  }
  complaint.history.push({
    status: 'CLOSED',
    note: rating ? `Citizen confirmed fix (${rating}/5 stars).` : 'Citizen confirmed fix.',
    by: user._id,
    role: user.role,
    at: now,
  });

  await complaint.save();
  return getComplaintById(complaint._id, user);
}

/**
 * Citizen owner reopens a RESOLVED complaint with a required reason and 0.5x SLA.
 */
async function reopenComplaint(complaintId, { reason }, user) {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  if (String(complaint.createdBy) !== String(user._id)) {
    throw new ApiError(403, 'Only the citizen who reported this complaint can reopen it.');
  }

  assertTransition(complaint.status, 'REOPENED');

  if (!reason || !reason.trim()) {
    throw new ApiError(400, 'A reason is required to reopen a complaint.');
  }

  const now = new Date();
  complaint.status = 'REOPENED';
  complaint.slaDeadline = calculateSlaDeadline(complaint.category, now, 0.5);
  complaint.history.push({
    status: 'REOPENED',
    note: reason.trim(),
    by: user._id,
    role: user.role,
    at: now,
  });

  await complaint.save();
  return getComplaintById(complaint._id, user);
}

/**
 * Toggles a citizen's upvote on another citizen's complaint and recalculates priorityScore.
 */
async function toggleUpvote(complaintId, user) {
  const complaint = await Complaint.findById(complaintId);
  if (!complaint) {
    throw new ApiError(404, 'Complaint not found.');
  }

  if (String(complaint.createdBy) === String(user._id)) {
    throw new ApiError(400, 'You cannot upvote your own complaint.');
  }

  const userIdStr = String(user._id);
  const existingIdx = complaint.upvotes.findIndex((id) => String(id) === userIdStr);

  let upvoted;
  if (existingIdx >= 0) {
    complaint.upvotes.splice(existingIdx, 1);
    upvoted = false;
  } else {
    complaint.upvotes.push(user._id);
    upvoted = true;
  }

  complaint.upvoteCount = complaint.upvotes.length;
  complaint.priorityScore = calculatePriorityScore(complaint);
  await complaint.save();

  return {
    complaintId: complaint._id,
    upvoted,
    upvoteCount: complaint.upvoteCount,
    priorityScore: complaint.priorityScore,
  };
}

/**
 * Finds open complaints within 50 meters of [lng, lat] in the same category
 * created within the last 14 days for duplicate detection.
 */
async function findNearbyDuplicates({ lat, lng, category }) {
  const fourteenDaysAgo = new Date(Date.now() - 14 * 24 * 60 * 60 * 1000);

  return Complaint.find({
    category,
    status: { $nin: ['CLOSED', 'REJECTED'] },
    createdAt: { $gte: fourteenDaysAgo },
    location: {
      $near: {
        $geometry: { type: 'Point', coordinates: [Number(lng), Number(lat)] },
        $maxDistance: 50,
      },
    },
  })
    .select('ticketId title status category upvoteCount createdAt ward')
    .populate('ward', 'name')
    .limit(5);
}

module.exports = {
  createComplaint,
  listComplaints,
  getComplaintById,
  updateComplaintStatus,
  resolveComplaint,
  assignComplaint,
  listComments,
  addComment,
  closeComplaint,
  reopenComplaint,
  toggleUpvote,
  findNearbyDuplicates,
};
