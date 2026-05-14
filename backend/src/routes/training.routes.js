// ============================================================
// Training Routes
// ============================================================
const { Router } = require('express');
const trainingController = require('../controllers/training.controller');
const { createTrainingValidation, assignTrainingValidation, updateProgressValidation } = require('../validations/training.validation');
const validate = require('../middlewares/validate');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');

const router = Router();
router.use(authenticate);

// Catalog
router.get('/catalog', trainingController.getAllTrainings);
router.post('/catalog', authorize('ADMIN', 'MANAGER'), createTrainingValidation, validate, trainingController.createTraining);

// Employee My Trainings
router.get('/me', trainingController.getMyTrainings);
router.post('/me', assignTrainingValidation, validate, trainingController.assignTraining);
router.delete('/me/:trainingId', trainingController.deenrollTraining);
router.put('/me/:trainingId/progress', updateProgressValidation, validate, trainingController.updateProgress);

// Employee My Dev Plans
router.get('/plans/me', trainingController.getMyDevPlans);

module.exports = router;
