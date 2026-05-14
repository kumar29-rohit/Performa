// ============================================================
// Health check controller — thin layer that calls the service
// and sends the response. No business logic here.
// ============================================================
const catchAsync = require('../utils/catchAsync');
const apiResponse = require('../utils/apiResponse');
const healthService = require('../services/health.service');
const { HTTP_STATUS } = require('../constants');

/**
 * GET /api/v1/health
 * Returns application health status.
 */
const getHealth = catchAsync(async (_req, res) => {
  const healthData = await healthService.getHealthStatus();

  res.status(HTTP_STATUS.OK).json(
    apiResponse(true, 'Performa API is running', healthData)
  );
});

module.exports = { getHealth };
