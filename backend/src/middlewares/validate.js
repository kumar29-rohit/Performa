// ============================================================
// Validation result middleware — checks express-validator
// results and returns 422 with errors if validation fails.
// ============================================================
const { validationResult } = require('express-validator');
const ApiError = require('../utils/apiError');
const { HTTP_STATUS } = require('../constants');

const validate = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const extractedErrors = errors.array().map((err) => ({
      field: err.path,
      message: err.msg,
    }));
    throw new ApiError(HTTP_STATUS.UNPROCESSABLE, 'Validation failed', extractedErrors);
  }
  next();
};

module.exports = validate;
