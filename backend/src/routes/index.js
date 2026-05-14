// ============================================================
// Route aggregator — mounts all feature routes under /api/v1.
// ============================================================
const { Router } = require('express');
const healthRoutes = require('./health.routes');
const authRoutes = require('./auth.routes');
const userRoutes = require('./user.routes');
const reviewRoutes = require('./review.routes');
const skillRoutes = require('./skill.routes');
const analyticsRoutes = require('./analytics.routes');
const trainingRoutes = require('./training.routes');
const goalRoutes = require('./goal.routes');
const notificationRoutes = require('./notification.routes');
const adminRoutes = require('./admin.routes');

const router = Router();

// Mount routes
router.use('/health', healthRoutes);
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/reviews', reviewRoutes);
router.use('/skills', skillRoutes);
router.use('/analytics', analyticsRoutes);
router.use('/training', trainingRoutes);
router.use('/goals', goalRoutes);
router.use('/notifications', notificationRoutes);
router.use('/admin', adminRoutes);

module.exports = router;
