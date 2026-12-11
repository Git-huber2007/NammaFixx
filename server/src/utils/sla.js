/**
 * Category-based SLA windows in hours.
 */
const SLA_HOURS_BY_CATEGORY = {
  GARBAGE: 24,
  STREETLIGHT: 48,
  WATER_LEAK: 48,
  POTHOLE: 72,
  DRAINAGE: 72,
  OTHER: 96,
};

function getSlaHours(category) {
  return SLA_HOURS_BY_CATEGORY[category] || 96;
}

/**
 * Calculates an SLA deadline from `fromDate` using category hours * multiplier.
 * Multiplier = 0.5 is used when a citizen reopens a complaint.
 */
function calculateSlaDeadline(category, fromDate = new Date(), multiplier = 1) {
  const hours = getSlaHours(category) * multiplier;
  return new Date(fromDate.getTime() + hours * 60 * 60 * 1000);
}

module.exports = {
  SLA_HOURS_BY_CATEGORY,
  getSlaHours,
  calculateSlaDeadline,
};
