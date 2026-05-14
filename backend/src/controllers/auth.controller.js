// ============================================================
// Auth controller — thin layer delegating to auth service.
// ============================================================
const catchAsync = require('../utils/catchAsync');
const apiResponse = require('../utils/apiResponse');
const authService = require('../services/auth.service');
const { HTTP_STATUS } = require('../constants');

/**
 * POST /api/v1/auth/register
 */
const register = catchAsync(async (req, res) => {
  const data = await authService.registerUser(req.body);
  res.status(HTTP_STATUS.CREATED).json(
    apiResponse(true, 'User registered successfully', data)
  );
});

/**
 * POST /api/v1/auth/login
 */
const login = catchAsync(async (req, res) => {
  const data = await authService.loginUser(req.body);
  res.status(HTTP_STATUS.OK).json(
    apiResponse(true, 'Login successful', data)
  );
});

/**
 * GET /api/v1/auth/me
 */
const getMe = catchAsync(async (req, res) => {
  const user = await authService.getCurrentUser(req.user.id);
  res.status(HTTP_STATUS.OK).json(
    apiResponse(true, 'User profile retrieved', user)
  );
});

module.exports = { register, login, getMe };
