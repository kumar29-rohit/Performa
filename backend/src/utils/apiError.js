// ============================================================
// Custom API Error class — allows throwing operational errors
// with an HTTP status code. Caught by the global error handler.
// ============================================================

class ApiError extends Error {
  /**
   * @param {number} statusCode - HTTP status code.
   * @param {string} message    - Error message.
   * @param {Array}  errors     - Optional array of validation errors.
   * @param {string} stack      - Optional stack trace override.
   */
  constructor(statusCode, message, errors = [], stack = '') {
    super(message);
    this.statusCode = statusCode;
    this.errors = errors;
    this.isOperational = true; // Distinguishes from programming bugs

    if (stack) {
      this.stack = stack;
    } else {
      Error.captureStackTrace(this, this.constructor);
    }
  }
}

module.exports = ApiError;
