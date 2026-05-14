// ============================================================
// Role-based authorization middleware — restricts access
// to endpoints based on user role.
// Usage: authorize('ADMIN', 'MANAGER')
// ============================================================
const ApiError = require('../utils/apiError');
const { HTTP_STATUS } = require('../constants');

const authorize = (...allowedRoles) => {
  return (req, _res, next) => {
    if (!req.user) {
      return next(new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Authentication required'));
    }

    if (!allowedRoles.includes(req.user.role)) {
      return next(
        new ApiError(
          HTTP_STATUS.FORBIDDEN,
          `Access denied. Role '${req.user.role}' is not authorized for this resource.`
        )
      );
    }

    next();
  };
};

module.exports = authorize;
