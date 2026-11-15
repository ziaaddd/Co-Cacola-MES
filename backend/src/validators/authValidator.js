const { body, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const User = require('../models/User');
const { rejectUnknownFields } = require('./requestValidation');

const userRoles = User.schema.path('role').enumValues;

const validateProfileUpdate = [
  rejectUnknownFields(['name']),
  body('name')
    .isString()
    .withMessage('Name must be a string')
    .bail()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Name must be between 2 and 120 characters')
];

const validateChangePassword = [
  rejectUnknownFields(['currentPassword', 'newPassword']),
  body('currentPassword')
    .isString()
    .withMessage('Current password is required'),
  body('newPassword')
    .isString()
    .withMessage('New password is required')
    .bail()
    .isLength({ min: 8 })
    .withMessage('New password must be at least 8 characters')
];

const validateRegistration = [
  body('name')
    .isString()
    .withMessage('Name must be a string')
    .bail()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Name must be between 2 and 120 characters'),
  body('email')
    .isString()
    .withMessage('Email must be a string')
    .bail()
    .trim()
    .toLowerCase()
    .isEmail()
    .withMessage('Email must be valid'),
  body('password')
    .isString()
    .withMessage('Password must be a string')
    .bail()
    .isLength({ min: 8 })
    .withMessage('Password must be at least 8 characters'),
  body('role')
    .isString()
    .withMessage('Role must be a string')
    .bail()
    .custom((role) => userRoles.includes(role))
    .withMessage(`Role must be one of: ${userRoles.join(', ')}`),
  body('assignedFactory').custom((value, { req }) => {
    if (req.body.role === 'admin') {
      if (value !== null) throw new Error('assignedFactory must be null for admin users');
      return true;
    }

    if (value === undefined || value === null || value === '') {
      throw new Error('assignedFactory is required for non-admin users');
    }
    if (typeof value !== 'string' || !mongoose.isObjectIdOrHexString(value)) {
      throw new Error('assignedFactory must be a valid ObjectId');
    }
    return true;
  })
];

function handleValidationErrors(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors: result.array().map(({ path, param, msg }) => ({
      field: path || param,
      message: msg
    }))
  });
}

module.exports = {
  validateRegistration,
  validateProfileUpdate,
  validateChangePassword,
  handleValidationErrors
};
