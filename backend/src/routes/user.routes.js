// ============================================================
// User Routes — defines endpoints for employee management.
// ============================================================
const { Router } = require('express');
const userController = require('../controllers/user.controller');
const { createUserValidation, updateUserValidation } = require('../validations/user.validation');
const validate = require('../middlewares/validate');
const authenticate = require('../middlewares/authenticate');
const authorize = require('../middlewares/authorize');

const router = Router();

// Protect all routes
router.use(authenticate);

// Get list of managers (for dropdowns)
router.get('/managers', userController.getManagers);

// Get all users (Admin & Manager)
router.get('/', authorize('ADMIN', 'MANAGER'), userController.getAllUsers);

// Get specific user
router.get('/:id', userController.getUserById);

// Update own profile
router.put('/me', userController.updateMe);

// Create user (Admin only)
router.post(
  '/',
  authorize('ADMIN'),
  createUserValidation,
  validate,
  userController.createUser
);

// Update user (Admin only)
router.put(
  '/:id',
  authorize('ADMIN'),
  updateUserValidation,
  validate,
  userController.updateUser
);

// Delete user (Admin only)
router.delete('/:id', authorize('ADMIN'), userController.deleteUser);

module.exports = router;
