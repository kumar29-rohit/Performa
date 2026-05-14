// ============================================================
// Auth routes — register, login, get current user.
// ============================================================
const { Router } = require('express');
const { register, login, getMe } = require('../controllers/auth.controller');
const { registerValidation, loginValidation } = require('../validations');
const validate = require('../middlewares/validate');
const authenticate = require('../middlewares/authenticate');

const router = Router();

// POST /api/v1/auth/register
router.post('/register', registerValidation, validate, register);

// POST /api/v1/auth/login
router.post('/login', loginValidation, validate, login);

// GET /api/v1/auth/me  (protected)
router.get('/me', authenticate, getMe);

module.exports = router;
