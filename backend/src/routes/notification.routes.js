// ============================================================
// Notification Routes
// ============================================================
const { Router } = require('express');
const notificationController = require('../controllers/notification.controller');
const authenticate = require('../middlewares/authenticate');

const router = Router();
router.use(authenticate);

router.get('/', notificationController.getMyNotifications);
router.put('/mark-all-read', notificationController.markAllAsRead);
router.put('/:id/read', notificationController.markAsRead);

// Utility route to scan for overdue items and generate notifications (Simulates a CRON job)
router.post('/trigger-reminders', notificationController.triggerReminders);

module.exports = router;
