const ApiError = require('../utils/ApiError');

/**
 * Catches unmatched routes and forwards a 404 ApiError to the central error handler.
 */
function notFound(req, res, next) {
  next(new ApiError(404, `Route not found: ${req.method} ${req.originalUrl}`));
}

module.exports = notFound;
