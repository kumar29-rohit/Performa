// ============================================================
// Admin Controller
// ============================================================
const catchAsync = require('../utils/catchAsync');
const apiResponse = require('../utils/apiResponse');
const adminService = require('../services/admin.service');
const { HTTP_STATUS } = require('../constants');

const getSystemAnalytics = catchAsync(async (req, res) => {
  const data = await adminService.getSystemAnalytics();
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'System analytics fetched', data));
});

const getActivityLogs = catchAsync(async (req, res) => {
  const limit = req.query.limit ? parseInt(req.query.limit) : 50;
  const logs = await adminService.getActivityLogs(limit);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Activity logs fetched', logs));
});

const updateUserAccess = catchAsync(async (req, res) => {
  const user = await adminService.updateUserAccess(req.user.id, req.params.id, req.body);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'User access updated', user));
});

module.exports = {
  getSystemAnalytics,
  getActivityLogs,
  updateUserAccess
};
