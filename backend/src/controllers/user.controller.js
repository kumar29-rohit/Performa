// ============================================================
// User Controller — route handlers for employee management.
// ============================================================
const catchAsync = require('../utils/catchAsync');
const apiResponse = require('../utils/apiResponse');
const userService = require('../services/user.service');
const { HTTP_STATUS } = require('../constants');

const getAllUsers = catchAsync(async (req, res) => {
  const result = await userService.getAllUsers(req.query);
  res.status(HTTP_STATUS.OK).json(
    apiResponse(true, 'Users retrieved successfully', result.data, result.meta)
  );
});

const getUserById = catchAsync(async (req, res) => {
  const user = await userService.getUserById(req.params.id);
  res.status(HTTP_STATUS.OK).json(
    apiResponse(true, 'User retrieved successfully', user)
  );
});

const createUser = catchAsync(async (req, res) => {
  const user = await userService.createUser(req.body);
  res.status(HTTP_STATUS.CREATED).json(
    apiResponse(true, 'User created successfully', user)
  );
});

const updateUser = catchAsync(async (req, res) => {
  const user = await userService.updateUser(req.params.id, req.body);
  res.status(HTTP_STATUS.OK).json(
    apiResponse(true, 'User updated successfully', user)
  );
});

const deleteUser = catchAsync(async (req, res) => {
  await userService.deleteUser(req.params.id);
  res.status(HTTP_STATUS.OK).json(
    apiResponse(true, 'User deleted successfully', null)
  );
});

const updateMe = catchAsync(async (req, res) => {
  const user = await userService.updateUser(req.user.id, req.body);
  res.status(HTTP_STATUS.OK).json(
    apiResponse(true, 'Profile updated successfully', user)
  );
});

const getManagers = catchAsync(async (req, res) => {
  const managers = await userService.getManagers();
  res.status(HTTP_STATUS.OK).json(
    apiResponse(true, 'Managers retrieved successfully', managers)
  );
});

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getManagers,
  updateMe,
};
