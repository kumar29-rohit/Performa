// ============================================================
// Training Validations
// ============================================================
const { body } = require('express-validator');

const createTrainingValidation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('type').isIn(['COURSE', 'WORKSHOP', 'CERTIFICATION', 'MENTORSHIP']).withMessage('Invalid training type'),
  body('description').optional().isString(),
  body('duration').notEmpty().withMessage('Duration is required').isInt().withMessage('Duration must be a valid number'),
  body('provider').optional().isString(),
  body('skillId').optional({ nullable: true }).isUUID(),
];

const assignTrainingValidation = [
  body('trainingId').isUUID().withMessage('Valid training ID is required'),
  body('dueDate').optional({ nullable: true }).isISO8601(),
];

const updateProgressValidation = [
  body('progress').isInt({ min: 0, max: 100 }).withMessage('Progress must be 0-100'),
];

module.exports = {
  createTrainingValidation,
  assignTrainingValidation,
  updateProgressValidation,
};
