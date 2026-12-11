const asyncHandler = require('../utils/asyncHandler');
const complaintService = require('../services/complaintService');

const createComplaint = asyncHandler(async (req, res) => {
  const complaint = await complaintService.createComplaint(req.body, req.files, req.user);
  res.status(201).json({
    success: true,
    message: 'Complaint submitted successfully.',
    data: { complaint },
  });
});

const getComplaints = asyncHandler(async (req, res) => {
  const result = await complaintService.listComplaints(req.query, req.user);
  res.status(200).json({
    success: true,
    data: result,
  });
});

const getComplaintById = asyncHandler(async (req, res) => {
  const complaint = await complaintService.getComplaintById(req.params.id, req.user);
  res.status(200).json({
    success: true,
    data: { complaint },
  });
});

const updateStatus = asyncHandler(async (req, res) => {
  const complaint = await complaintService.updateComplaintStatus(
    req.params.id,
    req.body,
    req.user
  );
  res.status(200).json({
    success: true,
    message: `Complaint status updated to ${complaint.status}.`,
    data: { complaint },
  });
});

const resolveComplaint = asyncHandler(async (req, res) => {
  const complaint = await complaintService.resolveComplaint(
    req.params.id,
    req.body,
    req.files,
    req.user
  );
  res.status(200).json({
    success: true,
    message: 'Complaint resolved with proof-of-fix photos.',
    data: { complaint },
  });
});

const assignComplaint = asyncHandler(async (req, res) => {
  const complaint = await complaintService.assignComplaint(
    req.params.id,
    req.body.officerId,
    req.user
  );
  res.status(200).json({
    success: true,
    message: 'Complaint assigned.',
    data: { complaint },
  });
});

const getComments = asyncHandler(async (req, res) => {
  const comments = await complaintService.listComments(req.params.id, req.user);
  res.status(200).json({
    success: true,
    data: { comments },
  });
});

const addComment = asyncHandler(async (req, res) => {
  const comment = await complaintService.addComment(req.params.id, req.body.text, req.user);
  res.status(201).json({
    success: true,
    message: 'Comment added.',
    data: { comment },
  });
});

const closeComplaint = asyncHandler(async (req, res) => {
  const complaint = await complaintService.closeComplaint(req.params.id, req.body, req.user);
  res.status(200).json({
    success: true,
    message: 'Complaint closed. Thank you for your feedback!',
    data: { complaint },
  });
});

const reopenComplaint = asyncHandler(async (req, res) => {
  const complaint = await complaintService.reopenComplaint(req.params.id, req.body, req.user);
  res.status(200).json({
    success: true,
    message: 'Complaint reopened.',
    data: { complaint },
  });
});

const toggleUpvote = asyncHandler(async (req, res) => {
  const result = await complaintService.toggleUpvote(req.params.id, req.user);
  res.status(200).json({
    success: true,
    message: result.upvoted ? 'Complaint upvoted.' : 'Upvote removed.',
    data: result,
  });
});

const getNearbyDuplicates = asyncHandler(async (req, res) => {
  const duplicates = await complaintService.findNearbyDuplicates(req.query);
  res.status(200).json({
    success: true,
    data: { duplicates },
  });
});

module.exports = {
  createComplaint,
  getComplaints,
  getComplaintById,
  updateStatus,
  resolveComplaint,
  assignComplaint,
  getComments,
  addComment,
  closeComplaint,
  reopenComplaint,
  toggleUpvote,
  getNearbyDuplicates,
};
