const cron = require('node-cron');
const { runAutoCloseCheck } = require('../services/escalationService');

/**
 * Runs 7-day auto-close check every hour.
 */
function startAutoCloseJob() {
  return cron.schedule('0 * * * *', async () => {
    try {
      const result = await runAutoCloseCheck();
      if (result.autoClosedCount > 0) {
        console.log(`[cron] Auto-closed ${result.autoClosedCount} resolved complaint(s).`);
      }
    } catch (error) {
      console.error('[cron] Auto-close job failed:', error.message);
    }
  });
}

module.exports = startAutoCloseJob;
