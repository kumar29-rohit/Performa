// ============================================================
// Review Validations — express-validator chains for review CRUD.
// ============================================================
const { body } = require('express-validator');

const createReviewValidation = [
  body('title').notEmpty().withMessage('Title is required'),
  body('type').isIn(['QUARTERLY', 'ANNUAL', 'PROBATION', 'PROJECT']).withMessage('Invalid review type'),
  body('employeeId').isUUID().withMessage('Valid employee ID is required'),
  body('reviewerId').isUUID().withMessage('Valid reviewer ID is required'),
  body('periodStart').isISO8601().withMessage('Valid period start date is required'),
  body('periodEnd').isISO8601().withMessage('Valid period end date is required')
    .custom((value, { req }) => {
      if (new Date(value) < new Date(req.body.periodStart)) {
        throw new Error('Period end date must be after or equal to period start date');
      }
      return true;
    }),
];

const updateReviewValidation = [
  body('title').optional().notEmpty().withMessage('Title cannot be empty'),
  body('status').optional().isIn(['DRAFT', 'SELF_REVIEW_PENDING', 'MANAGER_REVIEW_PENDING', 'COMPLETED']).withMessage('Invalid status'),
  body('rating').optional({ nullable: true }).isFloat({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('strengths').optional().isArray(),
  body('weaknesses').optional().isArray(),
  body('selfReview').optional({ nullable: true }).isString(),
  body('managerReview').optional({ nullable: true }).isString(),
  body('goals').optional({ nullable: true }).isString(),
];

module.exports = {
  createReviewValidation,
  updateReviewValidation,
};
