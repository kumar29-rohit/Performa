// ============================================================
// Notification Controller
// ============================================================
const catchAsync = require('../utils/catchAsync');
const apiResponse = require('../utils/apiResponse');
const notificationService = require('../services/notification.service');
const { HTTP_STATUS } = require('../constants');

const getMyNotifications = catchAsync(async (req, res) => {
  const notifications = await notificationService.getMyNotifications(req.user.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Notifications fetched', notifications));
});

const markAsRead = catchAsync(async (req, res) => {
  const notification = await notificationService.markAsRead(req.params.id, req.user.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'Notification marked as read', notification));
});

const markAllAsRead = catchAsync(async (req, res) => {
  await notificationService.markAllAsRead(req.user.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, 'All notifications marked as read'));
});

const triggerReminders = catchAsync(async (req, res) => {
  const result = await notificationService.triggerReminders(req.user.id);
  res.status(HTTP_STATUS.OK).json(apiResponse(true, result.message));
});

module.exports = {
  getMyNotifications,
  markAsRead,
  markAllAsRead,
  triggerReminders
};
