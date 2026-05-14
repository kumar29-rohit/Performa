// ============================================================
// Goal Service
// ============================================================
const prisma = require('../prisma/client');
const ApiError = require('../utils/apiError');
const { HTTP_STATUS } = require('../constants');

const getEmployeeGoals = async (employeeId, query = {}) => {
  const { status, category, approvalStatus } = query;
  const where = { employeeId };
  
  if (status) where.status = status;
  if (category) where.category = category;
  if (approvalStatus) where.approvalStatus = approvalStatus;

  return await prisma.goal.findMany({
    where,
    orderBy: { deadline: 'asc' },
    include: { employee: { select: { firstName: true, lastName: true } } }
  });
};

const createGoal = async (employeeId, data) => {
  // If user is employee, defaults to pending. If created by manager, can default to APPROVED.
  return await prisma.goal.create({
    data: {
      ...data,
      employeeId,
      approvalStatus: data.approvalStatus || 'PENDING'
    }
  });
};

const updateGoalProgress = async (id, employeeId, data) => {
  const goal = await prisma.goal.findUnique({ where: { id } });
  if (!goal) throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Goal not found');
  if (goal.employeeId !== employeeId) throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Not your goal');

  let { progress, status } = data;
  if (progress === 100) status = 'COMPLETED';
  if (progress > 0 && progress < 100 && goal.status === 'NOT_STARTED') status = 'IN_PROGRESS';

  return await prisma.goal.update({
    where: { id },
    data: { progress, status: status || goal.status }
  });
};

const approveGoal = async (id, managerId, approvalStatus) => {
  const goal = await prisma.goal.findUnique({
    where: { id },
    include: { employee: true }
  });
  if (!goal) throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Goal not found');
  
  // Verify auth: only manager of employee can approve
  if (goal.employee.managerId !== managerId) {
    throw new ApiError(HTTP_STATUS.FORBIDDEN, 'You are not the manager for this employee');
  }

  return await prisma.goal.update({
    where: { id },
    data: { approvalStatus }
  });
};

const getGoalAnalytics = async (employeeId) => {
  const goals = await prisma.goal.findMany({ where: { employeeId } });
  
  const total = goals.length;
  const completed = goals.filter(g => g.status === 'COMPLETED').length;
  const avgProgress = total ? goals.reduce((acc, g) => acc + g.progress, 0) / total : 0;
  
  const byCategory = goals.reduce((acc, g) => {
    acc[g.category] = (acc[g.category] || 0) + 1;
    return acc;
  }, {});

  return {
    totalGoals: total,
    completedGoals: completed,
    completionRate: total ? Math.round((completed / total) * 100) : 0,
    averageProgress: Math.round(avgProgress),
    byCategory
  };
};

module.exports = {
  getEmployeeGoals,
  createGoal,
  updateGoalProgress,
  approveGoal,
  getGoalAnalytics,
};
