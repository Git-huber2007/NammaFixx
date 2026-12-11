const env = require('../config/env');

/**
 * Central Express error handler.
 * Never leaks stack traces or internal details in production.
 */
function errorHandler(err, req, res, _next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'Something went wrong';

  // Convert Multer upload limit errors into 400 Bad Request
  if (err.name === 'MulterError') {
    statusCode = 400;
    if (err.code === 'LIMIT_FILE_SIZE') message = 'Each image must be 5 MB or smaller.';
    if (err.code === 'LIMIT_FILE_COUNT') message = 'You can upload at most 3 images.';
  }

  if (statusCode === 500 && env.nodeEnv === 'production') {
    message = 'Internal server error';
  }

  const payload = {
    success: false,
    message,
  };

  if (err.errors) {
    payload.errors = err.errors;
  }

  if (env.nodeEnv === 'development' && err.stack) {
    payload.stack = err.stack;
  }

  res.status(statusCode).json(payload);
}

module.exports = errorHandler;
