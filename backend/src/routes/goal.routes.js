// ============================================================
// Goal Routes
// ============================================================
const { Router } = require('express');
const goalController = require('../controllers/goal.controller');
const { createGoalValidation, updateProgressValidation, approveGoalValidation } = require('../validations/goal.validation');
const validate = require('../middlewares/validate');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');

const router = Router();
router.use(authenticate);

// Self Goals
router.get('/me', goalController.getMyGoals);
router.post('/me', createGoalValidation, validate, goalController.createMyGoal);
router.put('/me/:id/progress', updateProgressValidation, validate, goalController.updateProgress);
router.get('/me/analytics', goalController.getMyAnalytics);

// Manager Actions (on employees)
router.get('/employee/:id', authorize('MANAGER', 'ADMIN'), goalController.getEmployeeGoals);
router.post('/employee/:id', authorize('MANAGER', 'ADMIN'), createGoalValidation, validate, goalController.createEmployeeGoal);
router.put('/:id/approve', authorize('MANAGER', 'ADMIN'), approveGoalValidation, validate, goalController.approveGoal);

module.exports = router;
