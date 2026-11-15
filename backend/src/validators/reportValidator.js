const { query, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Report = require('../models/Report');

const reportTypes = Report.schema.path('type').enumValues;

const validateReportQuery = [
  query('factoryId')
    .optional()
    .custom((value) => mongoose.isObjectIdOrHexString(value))
    .withMessage('factoryId must be a valid ObjectId'),
  query('type')
    .optional()
    .isIn(reportTypes)
    .withMessage(`type must be one of: ${reportTypes.join(', ')}`),
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be an integer between 1 and 100')
];

function handleReportValidation(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors: result.array().map(({ path, msg }) => ({ field: path, message: msg }))
  });
}

module.exports = { validateReportQuery, handleReportValidation };
