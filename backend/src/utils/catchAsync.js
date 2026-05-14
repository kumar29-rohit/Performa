// ============================================================
// catchAsync — wraps an async route handler so that any
// rejected promise is forwarded to Express's next() instead
// of causing an unhandled promise rejection.
// ============================================================

/**
 * @param {Function} fn - Async express handler (req, res, next).
 * @returns {Function}  - Wrapped handler that catches errors.
 */
const catchAsync = (fn) => {
  return (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
};

module.exports = catchAsync;
