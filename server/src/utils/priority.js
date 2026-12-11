/**
 * Calculates complaint priority score:
 * priorityScore = upvoteCount * 2 + escalationLevel * 5 + (hoursOpen / 24)
 */
function calculatePriorityScore(complaint, now = new Date()) {
  const upvotes = complaint.upvoteCount || 0;
  const escalation = complaint.escalationLevel || 0;
  const createdAt = complaint.createdAt ? new Date(complaint.createdAt) : now;
  const hoursOpen = Math.max(0, (now.getTime() - createdAt.getTime()) / (1000 * 60 * 60));

  return Number((upvotes * 2 + escalation * 5 + hoursOpen / 24).toFixed(2));
}

module.exports = { calculatePriorityScore };
