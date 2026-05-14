// ============================================================
// Review Controller — route handlers for performance reviews.
// ============================================================
const catchAsync = require('../utils/catchAsync');
const apiResponse = require('../utils/apiResponse');
const reviewService = require('../services/review.service');
const { HTTP_STATUS } = require('../constants');

const getAllReviews = catchAsync(async (req, res) => {
  const result = await reviewService.getAllReviews(req.query, req.user);
  res.status(HTTP_STATUS.OK).json(
    apiResponse(true, 'Reviews retrieved successfully', result.data, result.meta)
  );
});

const getReviewById = catchAsync(async (req, res) => {
  const review = await reviewService.getReviewById(req.params.id, req.user);
  res.status(HTTP_STATUS.OK).json(
    apiResponse(true, 'Review retrieved successfully', review)
  );
});

const createReview = catchAsync(async (req, res) => {
  const review = await reviewService.createReview(req.body);
  res.status(HTTP_STATUS.CREATED).json(
    apiResponse(true, 'Review created successfully', review)
  );
});

const updateReview = catchAsync(async (req, res) => {
  const review = await reviewService.updateReview(req.params.id, req.body, req.user);
  res.status(HTTP_STATUS.OK).json(
    apiResponse(true, 'Review updated successfully', review)
  );
});

const deleteReview = catchAsync(async (req, res) => {
  await reviewService.deleteReview(req.params.id);
  res.status(HTTP_STATUS.OK).json(
    apiResponse(true, 'Review deleted successfully', null)
  );
});

module.exports = {
  getAllReviews,
  getReviewById,
  createReview,
  updateReview,
  deleteReview,
};
