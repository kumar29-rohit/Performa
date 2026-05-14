// ============================================================
// 404 Not Found middleware — catches any request that doesn't
// match a defined route and returns a helpful error.
// ============================================================
const ApiError = require('../utils/apiError');
const { HTTP_STATUS } = require('../constants');

const notFound = (req, _res, next) => {
  next(new ApiError(HTTP_STATUS.NOT_FOUND, `Route not found: ${req.method} ${req.originalUrl}`));
};

module.exports = notFound;
