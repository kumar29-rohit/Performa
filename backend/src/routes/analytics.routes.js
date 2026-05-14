// ============================================================
// Analytics Routes
// ============================================================
const { Router } = require('express');
const analyticsController = require('../controllers/analytics.controller');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');

const router = Router();
router.use(authenticate);

// Personal Analytics
router.get('/gaps/me', analyticsController.getMyGapAnalysis);

// Team/Manager Analytics
router.get('/gaps/team', authorize('MANAGER', 'ADMIN'), analyticsController.getTeamGapAnalysis);
router.get('/gaps/employee/:id', authorize('MANAGER', 'ADMIN'), analyticsController.getEmployeeGapAnalysis);

// Advanced Dashboard Analytics
router.get('/dashboard', authorize('MANAGER', 'ADMIN'), analyticsController.getDashboardData);

// AI Performance Summary
router.get('/summary/employee/:id', authorize('MANAGER', 'ADMIN'), analyticsController.generateSummary);

// Promotion Readiness
router.get('/promotion-readiness', authorize('MANAGER', 'ADMIN'), analyticsController.getPromotionReadiness);

// Attrition Risk
router.get('/attrition-risk', authorize('MANAGER', 'ADMIN'), analyticsController.getAttritionRisk);

module.exports = router;
