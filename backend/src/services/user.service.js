// ============================================================
// User Service — business logic for employee management.
// ============================================================
const bcrypt = require('bcryptjs');
const prisma = require('../prisma/client');
const ApiError = require('../utils/apiError');
const { HTTP_STATUS } = require('../constants');
const { excludeFields } = require('../helpers');

const SALT_ROUNDS = 12;

/**
 * Get all users with pagination, filtering, and searching.
 */
const getAllUsers = async (query) => {
  const { page = 1, limit = 10, search, role, department, isActive, skill, managerId, sortBy = 'createdAt', sortOrder = 'desc' } = query;
  const skip = (page - 1) * limit;

  // Build filter object
  const where = {};
  
  if (search) {
    where.OR = [
      { firstName: { contains: search, mode: 'insensitive' } },
      { lastName: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  if (role) where.role = role;
  if (department) where.department = department;
  if (managerId) where.managerId = managerId;
  if (isActive !== undefined) where.isActive = isActive === 'true';
  if (skill) {
    where.skills = {
      some: {
        skill: { name: { contains: skill, mode: 'insensitive' } }
      }
    };
  }

  const orderBy = {};
  if (['firstName', 'lastName', 'createdAt', 'role', 'department'].includes(sortBy)) {
    orderBy[sortBy] = sortOrder === 'asc' ? 'asc' : 'desc';
  } else {
    orderBy['createdAt'] = 'desc';
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      skip: parseInt(skip),
      take: parseInt(limit),
      orderBy,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        role: true,
        department: true,
        position: true,
        isActive: true,
        avatar: true,
        managerId: true,
        createdAt: true,
        manager: {
          select: {
            firstName: true,
            lastName: true,
          }
        }
      },
    }),
    prisma.user.count({ where }),
  ]);

  return {
    data: users,
    meta: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};

/**
 * Get user by ID.
 */
const getUserById = async (id) => {
  const user = await prisma.user.findUnique({
    where: { id },
    include: {
      manager: {
        select: { id: true, firstName: true, lastName: true }
      },
      directReports: {
        select: { id: true, firstName: true, lastName: true, position: true }
      }
    }
  });

  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
  }

  return excludeFields(user, ['password']);
};

/**
 * Create a new user (admin/manager).
 */
const createUser = async (userData) => {
  const { email, password, ...rest } = userData;

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new ApiError(HTTP_STATUS.CONFLICT, 'Email already in use');
  }

  const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);

  const user = await prisma.user.create({
    data: {
      email,
      password: hashedPassword,
      ...rest,
    },
  });

  return excludeFields(user, ['password']);
};

/**
 * Update a user.
 */
const updateUser = async (id, updateData) => {
  const { email, password, ...rest } = updateData;

  // Check if user exists
  const existingUser = await prisma.user.findUnique({ where: { id } });
  if (!existingUser) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
  }

  // Check email conflict
  if (email && email !== existingUser.email) {
    const emailConflict = await prisma.user.findUnique({ where: { email } });
    if (emailConflict) {
      throw new ApiError(HTTP_STATUS.CONFLICT, 'Email already in use');
    }
    rest.email = email;
  }

  // Handle password update if provided
  if (password) {
    rest.password = await bcrypt.hash(password, SALT_ROUNDS);
  }

  const user = await prisma.user.update({
    where: { id },
    data: rest,
  });

  return excludeFields(user, ['password']);
};

/**
 * Delete a user.
 */
const deleteUser = async (id) => {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user) {
    throw new ApiError(HTTP_STATUS.NOT_FOUND, 'User not found');
  }

  await prisma.user.delete({ where: { id } });
  return { id };
};

/**
 * Get all managers (for dropdowns).
 */
const getManagers = async () => {
  return await prisma.user.findMany({
    where: {
      role: {
        in: ['ADMIN', 'MANAGER']
      },
      isActive: true
    },
    select: {
      id: true,
      firstName: true,
      lastName: true,
      email: true,
      department: true
    },
    orderBy: { firstName: 'asc' }
  });
};

module.exports = {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  getManagers,
};
