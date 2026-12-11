const mongoose = require('mongoose');

const counterSchema = new mongoose.Schema({
  _id: { type: String, required: true },
  seq: { type: Number, default: 0 },
});

const Counter = mongoose.models.Counter || mongoose.model('Counter', counterSchema);

/**
 * Generates a unique human-readable ticketId, e.g. "NF-2026-000123".
 */
async function generateTicketId() {
  const year = new Date().getFullYear();
  const counterKey = `complaint_${year}`;

  const doc = await Counter.findByIdAndUpdate(
    counterKey,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const padded = String(doc.seq).padStart(6, '0');
  return `NF-${year}-${padded}`;
}

module.exports = { generateTicketId };
