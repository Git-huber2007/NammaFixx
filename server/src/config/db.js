const mongoose = require('mongoose');
const env = require('./env');

/**
 * Connects to MongoDB using Mongoose.
 * Exits the process on initial connection failure so the host (e.g. Render) can restart cleanly.
 */
async function connectDB() {
  if (!env.mongoUri) {
    throw new Error('MONGO_URI is not defined. Set it in server/.env before starting the server.');
  }

  const conn = await mongoose.connect(env.mongoUri);
  console.log(`[db] MongoDB connected: ${conn.connection.host}`);
  return conn;
}

module.exports = connectDB;
