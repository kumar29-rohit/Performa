// ============================================================
// Skill Controller
// ============================================================
const catchAsync = require('../utils/catchAsync');
const apiResponse = require('../utils/apiResponse');
const skillService = require('../services/skill.service');
const { HTTP_STATUS } = require('../constants');

const getAllSkills = catchAsync(async (req, res) => {
  const skills = await skillService.getAllSkills(req.query);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Skills fetched', skills));
});

const createSkill = catchAsync(async (req, res) => {
  const skill = await skillService.createSkill(req.body);
  res.status(HTTP_STATUS.CREATED).json(apiResponse(true, 'Skill created', skill));
});

const getMySkills = catchAsync(async (req, res) => {
  const skills = await skillService.getEmployeeSkills(req.user.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Employee skills fetched', skills));
});

const getEmployeeSkills = catchAsync(async (req, res) => {
  const skills = await skillService.getEmployeeSkills(req.params.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Employee skills fetched', skills));
});

const assignSkill = catchAsync(async (req, res) => {
  const targetUserId = req.params.id || req.user.id;
  const result = await skillService.assignSkillToEmployee(targetUserId, req.body);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Skill assigned/updated', result));
});

const removeSkill = catchAsync(async (req, res) => {
  const targetUserId = req.params.id || req.user.id;
  await skillService.removeSkillFromEmployee(targetUserId, req.params.skillId);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Skill removed', null));
});

const getTeamMatrix = catchAsync(async (req, res) => {
  const matrix = await skillService.getTeamSkillMatrix(req.user.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Team matrix fetched', matrix));
});

module.exports = {
  getAllSkills,
  createSkill,
  getMySkills,
  getEmployeeSkills,
  assignSkill,
  removeSkill,
  getTeamMatrix,
};
