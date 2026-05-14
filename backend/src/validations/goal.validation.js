// ============================================================
// Goal Validations
// ============================================================
const { body } = require('express-validator');

const createGoalValidation = [
  body('title').notEmpty().withMessage('Goal title is required'),
  body('description').optional().isString(),
  body('category').isIn(['PERFORMANCE', 'DEVELOPMENT', 'BEHAVIORAL', 'PROJECT']).withMessage('Invalid category'),
  body('deadline').optional({ nullable: true }).isISO8601().withMessage('Invalid deadline'),
];

const updateProgressValidation = [
  body('progress').isInt({ min: 0, max: 100 }).withMessage('Progress must be between 0 and 100'),
  body('status').optional().isIn(['NOT_STARTED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED']),
];

const approveGoalValidation = [
  body('approvalStatus').isIn(['PENDING', 'APPROVED', 'REJECTED']).withMessage('Invalid approval status'),
];

module.exports = {
  createGoalValidation,
  updateProgressValidation,
  approveGoalValidation,
};
