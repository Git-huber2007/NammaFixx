const cron = require('node-cron');
const { runEscalationCheck } = require('../services/escalationService');

/**
 * Runs SLA escalation check every 15 minutes.
 */
function startEscalationJob() {
  return cron.schedule('*/15 * * * *', async () => {
    try {
      const result = await runEscalationCheck();
      if (result.escalatedCount > 0) {
        console.log(`[cron] Escalated ${result.escalatedCount} overdue complaint(s).`);
      }
    } catch (error) {
      console.error('[cron] Escalation job failed:', error.message);
    }
  });
}

module.exports = startEscalationJob;
