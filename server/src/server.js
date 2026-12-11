const env = require('./config/env');
const connectDB = require('./config/db');
const app = require('./app');
const startEscalationJob = require('./jobs/escalation.job');
const startAutoCloseJob = require('./jobs/autoClose.job');

/**
 * Application entry point: connects to MongoDB, starts cron jobs, and starts the HTTP server.
 */
async function startServer() {
  try {
    await connectDB();
    startEscalationJob();
    startAutoCloseJob();
    app.listen(env.port, () => {
      console.log(`[server] NammaFix API running in ${env.nodeEnv} mode on port ${env.port}`);
    });
  } catch (error) {
    console.error('[server] Failed to start:', error.message);
    process.exit(1);
  }
}

startServer();
