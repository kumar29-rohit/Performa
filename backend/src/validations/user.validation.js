// ============================================================
// User Validations — express-validator chains for user CRUD.
// ============================================================
const { body } = require('express-validator');

const createUserValidation = [
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 8 }).withMessage('Password must be at least 8 characters long'),
  body('role').isIn(['ADMIN', 'MANAGER', 'EMPLOYEE']).withMessage('Invalid role'),
  body('department').optional().isString(),
  body('position').optional().isString(),
  body('managerId').optional().isUUID().withMessage('Valid Manager ID is required'),
];

const updateUserValidation = [
  body('firstName').optional().notEmpty().withMessage('First name cannot be empty'),
  body('lastName').optional().notEmpty().withMessage('Last name cannot be empty'),
  body('email').optional().isEmail().withMessage('Valid email is required'),
  body('role').optional().isIn(['ADMIN', 'MANAGER', 'EMPLOYEE']).withMessage('Invalid role'),
  body('department').optional().isString(),
  body('position').optional().isString(),
  body('isActive').optional().isBoolean(),
  body('managerId').optional({ nullable: true }).isUUID().withMessage('Valid Manager ID is required'),
];

module.exports = {
  createUserValidation,
  updateUserValidation,
};
