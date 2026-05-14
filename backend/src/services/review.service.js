// ============================================================
// Review Service — business logic for performance reviews.
// ============================================================
const prisma = require('../prisma/client');
const ApiError = require('../utils/apiError');
const { HTTP_STATUS } = require('../constants');

const getAllReviews = async (query, user) => {
  const { page = 1, limit = 10, status, type } = query;
  const skip = (page - 1) * limit;

  // Build filter based on role
  const where = {};
  
  if (user.role === 'EMPLOYEE') {
    where.employeeId = user.id;
  } else if (user.role === 'MANAGER') {
    // Manager sees reviews where they are the reviewer OR reviews of their direct reports
    where.OR = [
      { reviewerId: user.id },
      { employee: { managerId: user.id } }
    ];
  }
  // Admin sees all

  if (status) where.status = status;
  if (type) where.type = type;

  const [reviews, total] = await Promise.all([
    prisma.review.findMany({
      where,
      skip: parseInt(skip),
      take: parseInt(limit),
      orderBy: { createdAt: 'desc' },
      include: {
        employee: { select: { id: true, firstName: true, lastName: true, avatar: true, department: true, position: true } },
        reviewer: { select: { id: true, firstName: true, lastName: true } },
      },
    }),
    prisma.review.count({ where }),
  ]);

  return {
    data: reviews,
    meta: {
      total,
      page: parseInt(page),
      limit: parseInt(limit),
      totalPages: Math.ceil(total / limit),
    },
  };
};

const getReviewById = async (id, user) => {
  const review = await prisma.review.findUnique({
    where: { id },
    include: {
      employee: { select: { id: true, firstName: true, lastName: true, avatar: true, department: true, position: true, managerId: true } },
      reviewer: { select: { id: true, firstName: true, lastName: true } },
    },
  });

  if (!review) throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Review not found');

  // Authorization check
  if (
    user.role === 'EMPLOYEE' && review.employeeId !== user.id ||
    user.role === 'MANAGER' && review.reviewerId !== user.id && review.employee.managerId !== user.id
  ) {
    if (user.role !== 'ADMIN') throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Access denied');
  }

  return review;
};

const createReview = async (data) => {
  return await prisma.review.create({ data });
};

const updateReview = async (id, data, user) => {
  const existingReview = await getReviewById(id, user); // Will throw if not authorized

  return await prisma.review.update({
    where: { id },
    data,
    include: {
      employee: { select: { id: true, firstName: true, lastName: true } },
      reviewer: { select: { id: true, firstName: true, lastName: true } },
    }
  });
};

const deleteReview = async (id) => {
  await prisma.review.delete({ where: { id } });
  return { id };
};

module.exports = {
  getAllReviews,
  getReviewById,
  createReview,
  updateReview,
  deleteReview,
};
