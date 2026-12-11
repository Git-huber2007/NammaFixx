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
  const Complaint = mongoose.models.Complaint;

  let doc = await Counter.findByIdAndUpdate(
    counterKey,
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  // Guard against seeded databases where Counter lagged behind existing ticketIds
  if (Complaint) {
    const candidate = `NF-${year}-${String(doc.seq).padStart(6, '0')}`;
    const exists = await Complaint.exists({ ticketId: candidate });
    if (exists) {
      const latest = await Complaint.findOne({ ticketId: new RegExp(`^NF-${year}-`) })
        .sort({ ticketId: -1 })
        .select('ticketId')
        .lean();
      const maxSeq = latest ? Number(latest.ticketId.split('-')[2]) || 0 : 0;
      doc = await Counter.findByIdAndUpdate(
        counterKey,
        { $set: { seq: Math.max(doc.seq, maxSeq) + 1 } },
        { new: true, upsert: true }
      );
    }
  }

  const padded = String(doc.seq).padStart(6, '0');
  return `NF-${year}-${padded}`;
}

module.exports = { generateTicketId };
