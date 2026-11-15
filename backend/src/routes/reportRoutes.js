const express = require('express');
const { getReports } = require('../controllers/reportController');
const {
  validateReportQuery,
  handleReportValidation
} = require('../validators/reportValidator');

const router = express.Router();

router.get('/', validateReportQuery, handleReportValidation, getReports);

module.exports = router;
