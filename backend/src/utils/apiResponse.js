// ============================================================
// Reusable API response utility — ensures every endpoint
// returns a consistent JSON shape.
// Usage:  res.status(200).json(apiResponse(true, 'OK', data));
// ============================================================

/**
 * Build a standardised API response object.
 * @param {boolean} success - Whether the request succeeded.
 * @param {string}  message - Human-readable message.
 * @param {*}       data    - Payload (object, array, null).
 * @param {object}  meta    - Optional metadata (pagination, etc.).
 * @returns {object}
 */
const apiResponse = (success, message, data = null, meta = null) => {
  const response = {
    success,
    message,
    data,
  };

  if (meta) {
    response.meta = meta;
  }

  return response;
};

module.exports = apiResponse;
