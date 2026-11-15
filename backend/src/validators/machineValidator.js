const { query, validationResult } = require('express-validator');
const mongoose = require('mongoose');
const Machine = require('../models/Machine');

const machineStatuses = Machine.schema.path('status').enumValues;
const machineTypes = Machine.schema.path('type').enumValues;

const validateMachineQuery = [
  query('factoryId')
    .optional()
    .custom((value) => mongoose.isObjectIdOrHexString(value))
    .withMessage('factoryId must be a valid ObjectId'),
  query('lineId')
    .optional()
    .custom((value) => mongoose.isObjectIdOrHexString(value))
    .withMessage('lineId must be a valid ObjectId'),
  query('status')
    .optional()
    .isIn(machineStatuses)
    .withMessage(`status must be one of: ${machineStatuses.join(', ')}`),
  query('type')
    .optional()
    .isIn(machineTypes)
    .withMessage(`type must be one of: ${machineTypes.join(', ')}`),
  query('page').optional().isInt({ min: 1 }).withMessage('page must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('limit must be an integer between 1 and 100')
];

function handleMachineQueryValidation(req, res, next) {
  const result = validationResult(req);
  if (result.isEmpty()) return next();

  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors: result.array().map(({ path, msg }) => ({ field: path, message: msg }))
  });
}

module.exports = { validateMachineQuery, handleMachineQueryValidation, machineStatuses };
