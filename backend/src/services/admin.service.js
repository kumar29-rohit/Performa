// ============================================================
// Admin Service
// ============================================================
const prisma = require('../prisma/client');

const logActivity = async (userId, action, details = null) => {
  return await prisma.activityLog.create({
    data: {
      userId,
      action,
      details: details ? JSON.stringify(details) : null
    }
  });
};

const getSystemAnalytics = async () => {
  const [totalUsers, activeUsers, totalReviews, totalGoals, activeGoals] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { isActive: true } }),
    prisma.review.count(),
    prisma.goal.count(),
    prisma.goal.count({ where: { status: { in: ['NOT_STARTED', 'IN_PROGRESS'] } } }),
  ]);

  return {
    users: { total: totalUsers, active: activeUsers },
    reviews: { total: totalReviews },
    goals: { total: totalGoals, active: activeGoals }
  };
};

const getActivityLogs = async (limit = 50) => {
  return await prisma.activityLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: {
      user: { select: { firstName: true, lastName: true, email: true, role: true } }
    }
  });
};

const updateUserAccess = async (adminId, targetUserId, data) => {
  const { role, department, isActive } = data;
  
  const updated = await prisma.user.update({
    where: { id: targetUserId },
    data: {
      ...(role && { role }),
      ...(department !== undefined && { department }),
      ...(isActive !== undefined && { isActive }),
    }
  });

  await logActivity(adminId, 'UPDATED_USER_ACCESS', { targetUserId, updates: data });
  return updated;
};

module.exports = {
  logActivity,
  getSystemAnalytics,
  getActivityLogs,
  updateUserAccess
};
