const express = require('express');
const factoryController = require('../controllers/factoryController');
const {
  ensureFactoryAccess,
  validateObjectId
} = require('../middlewares/auth');

const router = express.Router();

router.get('/', factoryController.getFactoriesOverview);
router.get(
  '/:id/metrics',
  validateObjectId,
  ensureFactoryAccess,
  factoryController.getFactoryMetrics
);
router.get('/:id/lines', validateObjectId, ensureFactoryAccess, factoryController.getFactoryLines);
router.get(
  '/:id/timeline',
  validateObjectId,
  ensureFactoryAccess,
  factoryController.getFactoryTimeline
);
router.get('/:id', validateObjectId, ensureFactoryAccess, factoryController.getFactoryDetails);

module.exports = router;
