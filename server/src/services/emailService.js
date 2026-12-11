const nodemailer = require('nodemailer');

let cachedTransporter = null;

/**
 * Returns a lazy-initialized Nodemailer transporter when SMTP env vars are set.
 * Returns null in test or unconfigured environments so alerts fail safely.
 */
function getTransporter() {
  if (process.env.NODE_ENV === 'test') return null;
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;

  if (!cachedTransporter) {
    cachedTransporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      auth: { user, pass },
    });
  }
  return cachedTransporter;
}

/**
 * Sends a transactional email alert for high-priority civic events.
 */
async function sendAlertEmail({ to, subject, text, html }) {
  const transporter = getTransporter();
  if (!transporter || !to) {
    return { skipped: true };
  }

  try {
    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || `"NammaFix Alerts" <${process.env.SMTP_USER}>`,
      to,
      subject,
      text,
      html,
    });
    return { skipped: false, messageId: info.messageId };
  } catch (err) {
    console.warn(`[email] Failed to send alert to ${to}: ${err.message}`);
    return { skipped: true, error: err.message };
  }
}

module.exports = { sendAlertEmail, getTransporter };
