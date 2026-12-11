const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from server/.env in non-test environments
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const REQUIRED_IN_PROD = ['MONGO_URI', 'JWT_SECRET', 'CLIENT_URL'];

/**
 * Validates required environment variables on boot.
 * Fails fast in production if critical secrets or connection strings are missing.
 */
function validateEnv() {
  const missing = REQUIRED_IN_PROD.filter((key) => !process.env[key]);

  if (missing.length > 0) {
    const message = `Missing required environment variables: ${missing.join(', ')}`;
    if (process.env.NODE_ENV === 'production') {
      throw new Error(message);
    }
    if (process.env.NODE_ENV !== 'test') {
      console.warn(`[env] Warning: ${message}`);
    }
  }
}

validateEnv();

module.exports = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  mongoUri: process.env.MONGO_URI || '',
  jwtSecret: process.env.JWT_SECRET || 'dev_secret_change_me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '1d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
};
