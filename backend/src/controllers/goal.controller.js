// ============================================================
// Goal Controller
// ============================================================
const catchAsync = require('../utils/catchAsync');
const apiResponse = require('../utils/apiResponse');
const goalService = require('../services/goal.service');
const { HTTP_STATUS } = require('../constants');

const getMyGoals = catchAsync(async (req, res) => {
  const goals = await goalService.getEmployeeGoals(req.user.id, req.query);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Goals fetched', goals));
});

const getEmployeeGoals = catchAsync(async (req, res) => {
  const goals = await goalService.getEmployeeGoals(req.params.id, req.query);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Employee goals fetched', goals));
});

const createMyGoal = catchAsync(async (req, res) => {
  const goal = await goalService.createGoal(req.user.id, req.body);
  res.status(HTTP_STATUS.CREATED).json(apiResponse(true, 'Goal created', goal));
});

const createEmployeeGoal = catchAsync(async (req, res) => {
  const goal = await goalService.createGoal(req.params.id, { ...req.body, approvalStatus: 'APPROVED' });
  res.status(HTTP_STATUS.CREATED).json(apiResponse(true, 'Goal created and approved', goal));
});

const updateProgress = catchAsync(async (req, res) => {
  const result = await goalService.updateGoalProgress(req.params.id, req.user.id, req.body);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Progress updated', result));
});

const approveGoal = catchAsync(async (req, res) => {
  const result = await goalService.approveGoal(req.params.id, req.user.id, req.body.approvalStatus);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Goal approval status updated', result));
});

const getMyAnalytics = catchAsync(async (req, res) => {
  const stats = await goalService.getGoalAnalytics(req.user.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Goal analytics fetched', stats));
});

module.exports = {
  getMyGoals,
  getEmployeeGoals,
  createMyGoal,
  createEmployeeGoal,
  updateProgress,
  approveGoal,
  getMyAnalytics,
};
