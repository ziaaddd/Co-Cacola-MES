const express = require('express');
const {
  login,
  register,
  getMe,
  updateMe,
  changePassword
} = require('../controllers/authController');
const { protect, restrictTo } = require('../middlewares/auth');
const { loginLimiters } = require('../middlewares/loginRateLimit');
const {
  validateRegistration,
  validateProfileUpdate,
  validateChangePassword,
  handleValidationErrors
} = require('../validators/authValidator');

const router = express.Router();

router.post('/login', ...loginLimiters, login);
router.get('/me', protect, getMe);
router.patch('/me', protect, validateProfileUpdate, handleValidationErrors, updateMe);
router.patch(
  '/change-password',
  protect,
  validateChangePassword,
  handleValidationErrors,
  changePassword
);
router.post(
  '/register',
  protect,
  restrictTo('admin'),
  validateRegistration,
  handleValidationErrors,
  register
);

module.exports = router;
