const ApiError = require('./ApiError');

const STATUSES = [
  'SUBMITTED',
  'ASSIGNED',
  'IN_PROGRESS',
  'RESOLVED',
  'CLOSED',
  'REJECTED',
  'REOPENED',
];

/**
 * Single source of truth for allowed complaint status transitions.
 */
const ALLOWED_TRANSITIONS = {
  SUBMITTED: ['ASSIGNED', 'REJECTED'],
  ASSIGNED: ['IN_PROGRESS', 'REJECTED'],
  IN_PROGRESS: ['RESOLVED', 'REJECTED'],
  RESOLVED: ['CLOSED', 'REOPENED'],
  REOPENED: ['IN_PROGRESS', 'REJECTED'],
  CLOSED: [],
  REJECTED: [],
};

function canTransition(fromStatus, toStatus) {
  const allowed = ALLOWED_TRANSITIONS[fromStatus] || [];
  return allowed.includes(toStatus);
}

function assertTransition(fromStatus, toStatus) {
  if (!canTransition(fromStatus, toStatus)) {
    throw new ApiError(400, `Invalid status transition from ${fromStatus} to ${toStatus}.`);
  }
}

module.exports = {
  STATUSES,
  ALLOWED_TRANSITIONS,
  canTransition,
  assertTransition,
};
