const { body, query, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const User = require('../models/User');

const userRoles = User.schema.path('role').enumValues;

const validateUserListQuery = [
  query('role').optional().isIn(userRoles).withMessage(`role must be one of: ${userRoles.join(', ')}`),
  query('factoryId')
    .optional()
    .custom((value) => mongoose.isObjectIdOrHexString(value))
    .withMessage('factoryId must be a valid ObjectId'),
  query('search').optional().isString().withMessage('search must be a string'),
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be an integer between 1 and 100')
];

const validateUserUpdate = [
  body('name')
    .optional()
    .isString()
    .withMessage('Name must be a string')
    .bail()
    .trim()
    .isLength({ min: 2, max: 120 })
    .withMessage('Name must be between 2 and 120 characters'),
  body('role')
    .optional()
    .isString()
    .withMessage('Role must be a string')
    .bail()
    .custom((role) => userRoles.includes(role))
    .withMessage(`Role must be one of: ${userRoles.join(', ')}`),
  body('assignedFactory')
    .optional({ values: 'undefined' })
    .custom((value) => value === null || (typeof value === 'string' && mongoose.isObjectIdOrHexString(value)))
    .withMessage('assignedFactory must be null or a valid ObjectId')
];

function handleUserValidation(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors: result.array().map(({ path, msg }) => ({ field: path, message: msg }))
  });
}

module.exports = {
  validateUserListQuery,
  validateUserUpdate,
  handleUserValidation,
  userRoles
};
