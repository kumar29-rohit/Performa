// ============================================================
// Admin Routes
// ============================================================
const { Router } = require('express');
const adminController = require('../controllers/admin.controller');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');

const router = Router();

// Fully restrict to ADMIN only
router.use(authenticate);
router.use(authorize('ADMIN'));

router.get('/analytics', adminController.getSystemAnalytics);
router.get('/activity-logs', adminController.getActivityLogs);
router.put('/users/:id/access', adminController.updateUserAccess);

module.exports = router;
