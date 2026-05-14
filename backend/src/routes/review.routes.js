// ============================================================
// Review Routes — defines endpoints for performance reviews.
// ============================================================
const { Router } = require('express');
const reviewController = require('../controllers/review.controller');
const { createReviewValidation, updateReviewValidation } = require('../validations/review.validation');
const validate = require('../middlewares/validate');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');

const router = Router();

// All routes require authentication
router.use(authenticate);

router.get('/', reviewController.getAllReviews);
router.get('/:id', reviewController.getReviewById);

// Only Admins and Managers can create reviews
router.post(
  '/',
  authorize('ADMIN', 'MANAGER'),
  createReviewValidation,
  validate,
  reviewController.createReview
);

// Updates can be done by anyone (Employees update selfReview, Managers update rating)
// Logic inside service validates specific field access ideally, but for now we trust the auth check
router.put(
  '/:id',
  updateReviewValidation,
  validate,
  reviewController.updateReview
);

// Only Admins can delete reviews
router.delete('/:id', authorize('ADMIN'), reviewController.deleteReview);

module.exports = router;
