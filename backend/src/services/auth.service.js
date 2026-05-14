// ============================================================
// Auth service — business logic for authentication:
// register, login, get current user.
// ============================================================
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma/client');
const config = require('../config');
const ApiError = require('../utils/apiError');
const { HTTP_STATUS } = require('../constants');
const { excludeFields } = require('../helpers');

const SALT_ROUNDS = 12;

/**
 * Generate a JWT token for a given user ID.
 */
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, config.jwtSecret, {
    expiresIn: config.jwtExpiresIn,
  });
};

/**
 * Register a new user.
 */
const registerUser = async ({ firstName, lastName, email, password, role }) => {
  // Check if user already exists
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new ApiError(HTTP_STATUS.CONFLICT, 'An account with this email already exists');
  }

  // Hash password
  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  // Create user
  const user = await prisma.user.create({
    data: {
      firstName,
      lastName,
      email,
      password: hashedPassword,
      role: role || 'EMPLOYEE',
    },
  });

  // Generate token
  const token = generateToken(user.id);

  // Remove password from response
  const safeUser = excludeFields(user, ['password']);

  return { token, user: safeUser };
};

/**
 * Login with email and password.
 */
const loginUser = async ({ email, password }) => {
  // Find user by email
  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid email or password');
  }

  // Check if user is active
  if (!user.isActive) {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Your account has been deactivated. Contact an administrator.');
  }

  // Verify password
  const isPasswordValid = await bcrypt.compare(password, user.password);
  if (!isPasswordValid) {
    throw new ApiError(HTTP_STATUS.UNAUTHORIZED, 'Invalid email or password');
  }

  // Generate token
  const token = generateToken(user.id);

  // Remove password from response
  const safeUser = excludeFields(user, ['password']);

  return { token, user: safeUser };
};

/**
 * Get current user by ID (from JWT).
 */
const getCurrentUser = async (userId) => {
  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
  }

  return excludeFields(user, ['password']);
};

module.exports = { registerUser, loginUser, getCurrentUser, generateToken };
