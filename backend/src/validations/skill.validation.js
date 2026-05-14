// ============================================================
// Skill Validations
// ============================================================
const { body } = require('express-validator');

const createSkillValidation = [
  body('name').notEmpty().withMessage('Skill name is required'),
  body('category').isIn(['TECHNICAL', 'SOFT_SKILL', 'LEADERSHIP', 'DOMAIN']).withMessage('Invalid category'),
  body('description').optional().isString(),
];

const assignSkillValidation = [
  body('skillId').isUUID().withMessage('Valid skill ID is required'),
  body('proficiencyLevel').isInt({ min: 1, max: 5 }).withMessage('Level must be 1-5'),
  body('targetLevel').optional().isInt({ min: 1, max: 5 }).withMessage('Target must be 1-5'),
];

module.exports = {
  createSkillValidation,
  assignSkillValidation,
};
