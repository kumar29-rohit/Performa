// ============================================================
// Skill Routes
// ============================================================
const { Router } = require('express');
const skillController = require('../controllers/skill.controller');
const { createSkillValidation, assignSkillValidation } = require('../validations/skill.validation');
const validate = require('../middlewares/validate');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');

const router = Router();
router.use(authenticate);

// Skill Catalog
router.get('/catalog', skillController.getAllSkills);
router.post('/catalog', authorize('ADMIN', 'MANAGER'), createSkillValidation, validate, skillController.createSkill);

// Team Matrix
router.get('/matrix', authorize('MANAGER', 'ADMIN'), skillController.getTeamMatrix);

// My Skills (Self)
router.get('/me', skillController.getMySkills);
router.post('/me', assignSkillValidation, validate, skillController.assignSkill);
router.delete('/me/:skillId', skillController.removeSkill);

// Employee Skills (Manager/Admin managing someone else)
router.get('/employee/:id', authorize('MANAGER', 'ADMIN'), skillController.getEmployeeSkills);
router.post('/employee/:id', authorize('MANAGER', 'ADMIN'), assignSkillValidation, validate, skillController.assignSkill);
router.delete('/employee/:id/:skillId', authorize('MANAGER', 'ADMIN'), skillController.removeSkill);

module.exports = router;
