// ============================================================
// Global error-handling middleware — catches all errors thrown
// or passed via next(err) and returns a consistent JSON response.
// ============================================================
const config = require('../config');
const { HTTP_STATUS } = require('../constants');

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, _next) => {
  // Default values
  let statusCode = err.statusCode || HTTP_STATUS.INTERNAL_SERVER;
  let message = err.message || 'Internal Server Error';
  let errors = err.errors || [];

  // Prisma known request errors
  if (err.code === 'P2002') {
    statusCode = HTTP_STATUS.CONFLICT;
    message = `Duplicate value for field: ${err.meta?.target?.join(', ')}`;
  }

  // Prisma record not found
  if (err.code === 'P2025') {
    statusCode = HTTP_STATUS.NOT_FOUND;
    message = 'Record not found';
  }

  // JWT errors
  if (err.name === 'JsonWebTokenError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    message = 'Invalid token';
  }
  if (err.name === 'TokenExpiredError') {
    statusCode = HTTP_STATUS.UNAUTHORIZED;
    message = 'Token expired';
  }

  // Log error in development
  if (config.nodeEnv === 'development') {
    console.error('❌ Error:', {
      message: err.message,
      statusCode,
      stack: err.stack,
    });
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors,
    ...(config.nodeEnv === 'development' && { stack: err.stack }),
  });
};

module.exports = errorHandler;
