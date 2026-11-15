const express = require('express');
const lineController = require('../controllers/lineController');
const { ensureLineAccess, validateObjectId } = require('../middlewares/auth');

const router = express.Router();

router.get(
  '/:id/metrics',
  validateObjectId,
  ensureLineAccess,
  lineController.getLineMetrics
);
router.get(
  '/:id/timeline',
  validateObjectId,
  ensureLineAccess,
  lineController.getLineTimeline
);
router.get(
  '/:id/production-by-sku',
  validateObjectId,
  ensureLineAccess,
  lineController.getProductionBySku
);
router.get(
  '/:id/planning',
  validateObjectId,
  ensureLineAccess,
  lineController.getLinePlanning
);
router.get('/:id', validateObjectId, ensureLineAccess, lineController.getLineDetails);

module.exports = router;
