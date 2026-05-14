// ============================================================
// Analytics Controller
// ============================================================
const catchAsync = require('../utils/catchAsync');
const apiResponse = require('../utils/apiResponse');
const analyticsService = require('../services/analytics.service');
const { HTTP_STATUS } = require('../constants');

const getMyGapAnalysis = catchAsync(async (req, res) => {
  const analysis = await analyticsService.getEmployeeGapAnalysis(req.user.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Self analysis generated', analysis));
});

const getEmployeeGapAnalysis = catchAsync(async (req, res) => {
  const analysis = await analyticsService.getEmployeeGapAnalysis(req.params.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Employee analysis generated', analysis));
});

const getTeamGapAnalysis = catchAsync(async (req, res) => {
  const analysis = await analyticsService.getTeamGapAnalysis(req.user.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Team analysis generated', analysis));
});

const getDashboardData = catchAsync(async (req, res) => {
  const data = await analyticsService.getDashboardAnalytics();
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Dashboard analytics fetched', data));
});

const generateSummary = catchAsync(async (req, res) => {
  const summary = await analyticsService.generatePerformanceSummary(req.params.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'AI Summary generated', summary));
});

const getPromotionReadiness = catchAsync(async (req, res) => {
  const data = await analyticsService.getPromotionReadiness(req.user.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Promotion readiness fetched', data));
});

const getAttritionRisk = catchAsync(async (req, res) => {
  const data = await analyticsService.getAttritionRisk(req.user.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Attrition risk analysis fetched', data));
});

module.exports = {
  getMyGapAnalysis,
  getEmployeeGapAnalysis,
  getTeamGapAnalysis,
  getDashboardData,
  generateSummary,
  getPromotionReadiness,
  getAttritionRisk
};
