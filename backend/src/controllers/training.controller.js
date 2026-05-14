// ============================================================
// Training Controller
// ============================================================
const catchAsync = require('../utils/catchAsync');
const apiResponse = require('../utils/apiResponse');
const trainingService = require('../services/training.service');
const { HTTP_STATUS } = require('../constants');

const getAllTrainings = catchAsync(async (req, res) => {
  const trainings = await trainingService.getAllTrainings(req.user.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Training catalog fetched', trainings));
});

const createTraining = catchAsync(async (req, res) => {
  const training = await trainingService.createTraining(req.body);
  res.status(HTTP_STATUS.CREATED).json(apiResponse(true, 'Training created', training));
});

const getMyTrainings = catchAsync(async (req, res) => {
  const trainings = await trainingService.getEmployeeTrainings(req.user.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'My trainings fetched', trainings));
});

const assignTraining = catchAsync(async (req, res) => {
  const result = await trainingService.assignTrainingToEmployee(req.user.id, req.body);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Training assigned successfully', result));
});

const deenrollTraining = catchAsync(async (req, res) => {
  const { trainingId } = req.params;
  await trainingService.deenrollFromTraining(req.user.id, trainingId);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'De-enrolled successfully'));
});

const updateProgress = catchAsync(async (req, res) => {
  const { trainingId } = req.params;
  const { progress } = req.body;
  const result = await trainingService.updateTrainingProgress(req.user.id, trainingId, progress);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Progress updated', result));
});

const getMyDevPlans = catchAsync(async (req, res) => {
  const plans = await trainingService.getDevelopmentPlans(req.user.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Development plans fetched', plans));
});

module.exports = {
  getAllTrainings,
  createTraining,
  getMyTrainings,
  assignTraining,
  deenrollTraining,
  updateProgress,
  getMyDevPlans,
};
