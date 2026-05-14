// ============================================================
// Notification Service
// ============================================================
const prisma = require('../prisma/client');
const ApiError = require('../utils/apiError');
const { HTTP_STATUS } = require('../constants');

const createNotification = async (userId, data) => {
  return await prisma.notification.create({
    data: {
      userId,
      title: data.title,
      message: data.message,
      type: data.type || 'SYSTEM',
      link: data.link
    }
  });
};

const getMyNotifications = async (userId) => {
  return await prisma.notification.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 50 // Limit to last 50
  });
};

const markAsRead = async (notificationId, userId) => {
  const notif = await prisma.notification.findUnique({ where: { id: notificationId } });
  if (!notif) throw new ApiError(HTTP_STATUS.NOT_FOUND, 'Notification not found');
  if (notif.userId !== userId) throw new ApiError(HTTP_STATUS.FORBIDDEN, 'Access denied');

  return await prisma.notification.update({
    where: { id: notificationId },
    data: { isRead: true }
  });
};

const markAllAsRead = async (userId) => {
  return await prisma.notification.updateMany({
    where: { userId, isRead: false },
    data: { isRead: true }
  });
};

/**
 * Utility to scan database and generate reminders for overdue items.
 * (In a real app, this would be a CRON job).
 */
const triggerReminders = async (userId) => {
  let createdCount = 0;

  // 1. Goal Reminders
  const activeGoals = await prisma.goal.findMany({
    where: { employeeId: userId, status: { in: ['NOT_STARTED', 'IN_PROGRESS'] } }
  });

  for (const goal of activeGoals) {
    if (goal.deadline && new Date(goal.deadline) < new Date()) {
      await createNotification(userId, {
        title: 'Overdue Goal',
        message: `Your goal "${goal.title}" has passed its deadline.`,
        type: 'GOAL',
        link: '/goals'
      });
      createdCount++;
    }
  }

  // 2. Training Reminders
  const trainings = await prisma.employeeTraining.findMany({
    where: { employeeId: userId, status: 'IN_PROGRESS' },
    include: { training: true }
  });

  for (const t of trainings) {
    if (t.dueDate && new Date(t.dueDate) < new Date()) {
      await createNotification(userId, {
        title: 'Training Reminder',
        message: `You have overdue training: "${t.training.title}".`,
        type: 'TRAINING',
        link: '/training/my-plan'
      });
      createdCount++;
    }
  }

  // 3. Review Reminders (Manager)
  const userRole = await prisma.user.findUnique({ where: { id: userId } });
  if (userRole.role === 'MANAGER' || userRole.role === 'ADMIN') {
    const pendingReviews = await prisma.review.count({
      where: { reviewerId: userId, status: 'MANAGER_REVIEW_PENDING' }
    });
    if (pendingReviews > 0) {
      await createNotification(userId, {
        title: 'Pending Reviews',
        message: `You have ${pendingReviews} reviews awaiting your manager evaluation.`,
        type: 'REVIEW',
        link: '/reviews'
      });
      createdCount++;
    }
  }

  return { message: `Generated ${createdCount} reminders based on your current state.` };
};

module.exports = {
  createNotification,
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  triggerReminders
};
