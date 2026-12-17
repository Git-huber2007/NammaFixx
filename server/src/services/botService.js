const Complaint = require('../models/Complaint');
const Ward = require('../models/Ward');
const analyticsService = require('./analyticsService');

const SLA_SUMMARY =
  'Garbage: 24h · Streetlight: 48h · Water Leak: 48h · Pothole: 72h · Drainage: 72h · Other: 96h';

const SLA_SUMMARY_KN =
  'ಕಸ: 24ಗಂ · ಬೀದಿ ದೀಪ: 48ಗಂ · ನೀರಿನ ಸೋರಿಕೆ: 48ಗಂ · ಗುಂಡಿ: 72ಗಂ · ಚರಂಡಿ: 72ಗಂ · ಇತರೆ: 96ಗಂ';

/**
 * Optional Gemini enhancement when GEMINI_API_KEY is configured in environment.
 */
async function askGeminiIfConfigured(message, contextSummary, lang) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || process.env.NODE_ENV === 'test') return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are NammaBot, the civic assistant for NammaFix (Bengaluru BBMP civic complaint tracker). Reply concisely in ${
                    lang === 'kn' ? 'Kannada' : 'English'
                  } using this live context:\n${contextSummary}\n\nUser question: ${message}`,
                },
              ],
            },
          ],
        }),
      }
    );
    if (!res.ok) return null;
    const json = await res.json();
    return json?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch {
    return null;
  }
}

/**
 * Answers citizen questions, looks up live tickets/wards, and suggests civic ideas.
 */
async function generateBotReply({ message = '', lang = 'en' }) {
  const q = String(message || '').trim();
  const lower = q.toLowerCase();
  const isKn = lang === 'kn';

  if (!q) {
    return {
      reply: isKn
        ? 'ನಮಸ್ಕಾರ! ಟಿಕೆಟ್ ID, ವಾರ್ಡ್ ಕಾರ್ಯಕ್ಷಮತೆ, SLA ಗಡುವು ಅಥವಾ ನಾಗರಿಕ ಸಲಹೆಗಳ ಬಗ್ಗೆ ಕೇಳಿ.'
        : 'Namaskara! Ask me about a Ticket ID (e.g. NF-2026-000041), any Bengaluru ward, SLA deadlines, or civic improvement ideas.',
      suggestions: ['NF-2026-000041', 'Koramangala stats', 'SLA deadlines', 'Civic ideas'],
    };
  }

  // 1. Live Ticket ID lookup (e.g. NF-2026-000041)
  const ticketMatch = q.match(/NF-\d{4}-\d{6}/i);
  if (ticketMatch) {
    const ticketId = ticketMatch[0].toUpperCase();
    const ticket = await Complaint.findOne({ ticketId })
      .populate('ward', 'name number')
      .select('ticketId title status category slaDeadline escalationLevel upvoteCount')
      .lean();

    if (!ticket) {
      return {
        reply: isKn
          ? `ಟಿಕೆಟ್ ${ticketId} ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಸಂಖ್ಯೆಯನ್ನು ಪರಿಶೀಲಿಸಿ.`
          : `I couldn't find ticket ${ticketId}. Please double-check the ID or search on /track.`,
        suggestions: ['NF-2026-000041', 'SLA deadlines'],
      };
    }

    const dueStr = ticket.slaDeadline
      ? new Date(ticket.slaDeadline).toLocaleString('en-IN', {
          month: 'short',
          day: 'numeric',
          hour: 'numeric',
          minute: '2-digit',
        })
      : 'Pending assignment';

    return {
      reply: isKn
        ? `${ticket.ticketId} (${ticket.title}) ಪ್ರಸ್ತುತ "${ticket.status}" ಸ್ಥಿತಿಯಲ್ಲಿದೆ · ವಾರ್ಡ್ #${ticket.ward?.number || ''} ${ticket.ward?.name || ''} · ಬೆಂಬಲ: ${ticket.upvoteCount || 0} · SLA: ${dueStr}.`
        : `${ticket.ticketId} — "${ticket.title}" is currently ${ticket.status} in Ward #${ticket.ward?.number || ''} ${ticket.ward?.name || ''}. Upvotes: ${ticket.upvoteCount || 0} · SLA deadline: ${dueStr}.`,
      link: `/track/${ticket.ticketId}`,
      suggestions: ['SLA deadlines', 'Civic ideas'],
    };
  }

  // 2. Ward lookup by name (e.g. Koramangala, Indiranagar, Whitefield)
  const wards = await Ward.find().select('name number zone').lean();
  const matchedWard = wards.find((w) => lower.includes(w.name.toLowerCase()));
  if (matchedWard) {
    const [total, resolved] = await Promise.all([
      Complaint.countDocuments({ ward: matchedWard._id }),
      Complaint.countDocuments({ ward: matchedWard._id, status: { $in: ['RESOLVED', 'CLOSED'] } }),
    ]);
    const pct = total > 0 ? Math.round((resolved / total) * 100) : 0;

    return {
      reply: isKn
        ? `ವಾರ್ಡ್ #${matchedWard.number} ${matchedWard.name} (${matchedWard.zone} ವಲಯ): ಒಟ್ಟು ${total} ದೂರುಗಳು, ${resolved} ಪರಿಹರಿಸಲಾಗಿದೆ (${pct}%).`
        : `Ward #${matchedWard.number} ${matchedWard.name} (${matchedWard.zone} Zone): ${total} total complaints, ${resolved} resolved (${pct}% resolution rate). View full comparison on the Scorecard.`,
      link: '/scorecard',
      suggestions: ['Civic ideas', 'SLA deadlines'],
    };
  }

  // 3. Gather live citywide context for Gemini or grounded fallback
  const stats = await analyticsService.getPublicStats();
  const contextSummary = `Citywide: ${stats.totalComplaints} complaints, ${stats.resolvedComplaints} resolved across ${stats.totalWards} wards. SLAs: ${SLA_SUMMARY}.`;

  const geminiReply = await askGeminiIfConfigured(q, contextSummary, lang);
  if (geminiReply) {
    return { reply: geminiReply, suggestions: ['NF-2026-000041', 'Koramangala stats'] };
  }

  // 4. Grounded intent replies (always works with zero external API keys)
  if (lower.includes('sla') || lower.includes('deadline') || lower.includes('escalat') || lower.includes('time')) {
    return {
      reply: isKn
        ? `ವರ್ಗದ ಪ್ರಕಾರ SLA ಗಡುವು: ${SLA_SUMMARY_KN}. ಗಡುವು ಮೀರಿದರೆ ಪ್ರತಿ 15 ನಿಮಿಷಕ್ಕೊಮ್ಮೆ L0 → L1 → L2 ಸ್ವಯಂ-ಏರಿಕೆಯಾಗುತ್ತದೆ.`
        : `Category SLA deadlines: ${SLA_SUMMARY}. Any overdue open ticket auto-escalates every 15 minutes (L0 → L1 → L2) and alerts the BBMP Admin.`,
      link: '/scorecard',
      suggestions: ['Civic ideas', 'How to report'],
    };
  }

  if (lower.includes('idea') || lower.includes('improve') || lower.includes('suggest') || lower.includes('ward') || lower.includes('tip')) {
    const topCategories = await Complaint.aggregate([
      { $match: { status: { $nin: ['CLOSED', 'REJECTED'] } } },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } },
      { $limit: 2 },
    ]);
    const topText = topCategories.map((c) => `${c._id.replace('_', ' ')} (${c.count})`).join(' & ');
    return {
      reply: isKn
        ? `ನಾಗರಿಕ ಸಲಹೆಗಳು: 1) ದೂರು ಸಲ್ಲಿಸುವ ಮೊದಲು 50m ಹತ್ತಿರದ ದೂರುಗಳನ್ನು ಬೆಂಬಲಿಸಿ (Upvote) 2) ಕಾಮಗಾರಿ ನಂತರದ ಫೋಟೋ ಪರಿಶೀಲಿಸಿ 3) ಪ್ರಸ್ತುತ ನಗರದಲ್ಲಿ ಹೆಚ್ಚು ಬಾಕಿ ಇರುವ ಸಮಸ್ಯೆಗಳು: ${topText || 'Potholes & Garbage'}.`
        : `Top civic actions for your ward: 1) Upvote nearby 50m duplicates instead of splitting reports so priorityScore jumps fast. 2) Share /track links with neighbors on WhatsApp. 3) Focus Monsoon Watch drives on top open categories: ${topText || 'Potholes & Garbage'}.`,
      link: '/citizen/new',
      suggestions: ['SLA deadlines', 'NF-2026-000041'],
    };
  }

  if (lower.includes('report') || lower.includes('how') || lower.includes('photo') || lower.includes('submit')) {
    return {
      reply: isKn
        ? `ದೂರು ಸಲ್ಲಿಸಲು: "ದೂರು ನೀಡಿ" ಪುಟಕ್ಕೆ ಹೋಗಿ, ನಕ್ಷೆಯಲ್ಲಿ ಸ್ಥಳವನ್ನು ಗುರುತಿಸಿ (ಅಥವಾ GPS ಬಳಸಿ), ಫೋಟೋ ಅಪ್‌ಲೋಡ್ ಮಾಡಿ ಸಲ್ಲಿಸಿ.`
        : `To report an issue: Open Report Issue, tap a Quick Template or drop a map pin (Street/Satellite/Terrain + auto address), attach up to 3 photos, and submit. It auto-assigns to your Ward Officer!`,
      link: '/citizen/new',
      suggestions: ['SLA deadlines', 'Civic ideas'],
    };
  }

  return {
    reply: isKn
      ? `ಪ್ರಸ್ತುತ ನಮ್ಮಫಿಕ್ಸ್‌ನಲ್ಲಿ ${stats.totalWards} ವಾರ್ಡ್‌ಗಳಲ್ಲಿ ${stats.totalComplaints} ದೂರುಗಳು ದಾಖಲಾಗಿವೆ (${stats.resolvedComplaints} ಪರಿಹರಿಸಲಾಗಿದೆ). ಟಿಕೆಟ್ ID (ಉದಾ. NF-2026-000041) ಅಥವಾ ವಾರ್ಡ್ ಹೆಸರನ್ನು ಕೇಳಿ!`
      : `NammaFix currently tracks ${stats.totalComplaints} civic reports across ${stats.totalWards} Bengaluru wards (${stats.resolvedComplaints} resolved). Try asking for a Ticket ID (NF-2026-000041), a ward like Koramangala, SLA deadlines, or civic ideas!`,
    link: '/scorecard',
    suggestions: ['NF-2026-000041', 'Koramangala stats', 'SLA deadlines', 'Civic ideas'],
  };
}

module.exports = { generateBotReply };
