const mongoose = require('mongoose');
const metricsService = require('../services/metricsService');
const asyncHandler = require('../middlewares/asyncHandler');
const { getPeriod } = require('../utils/period');
const { getScopedFactoryId } = require('../middlewares/auth');

const getFactoriesOverview = asyncHandler(async (req, res) => {
  const period = getPeriod(req.query.period);
  const scopedFactoryId = getScopedFactoryId(req);
  const data = await metricsService.getFactoriesOverview(
    period,
    scopedFactoryId ? new mongoose.Types.ObjectId(scopedFactoryId) : null
  );

  return res.json({
    success: true,
    data,
    meta: { period: period.name, start: period.start, end: period.end }
  });
});

const getFactoryDetails = asyncHandler(async (req, res) => {
  const period = getPeriod(req.query.period);
  const data = await metricsService.getFactoryDetails(req.factoryId, period);
  if (!data) return res.status(404).json({ success: false, message: 'Factory not found' });

  // TODO: SLE/USLE are not present in the existing models.
  return res.json({
    success: true,
    data,
    meta: { period: period.name, start: period.start, end: period.end }
  });
});

const getFactoryMetrics = asyncHandler(async (req, res) => {
  const period = getPeriod(req.query.period);
  const metric = req.query.metric || 'oee';
  const supportedMetrics = ['oee', 'mtbf', 'uptime', 'speed', 'cycleTime'];
  if (!supportedMetrics.includes(metric)) {
    return res.status(400).json({
      success: false,
      message: `Invalid metric. Expected one of: ${supportedMetrics.join(', ')}`
    });
  }

  const data = await metricsService.getFactoryMetricsSeries(req.factoryId, period, metric);
  return res.json({
    success: true,
    data,
    meta: {
      period: period.name,
      metric,
      interval: period.name === 'last_week' ? 'day' : 'hour',
      start: period.start,
      end: period.end
    }
  });
});

const getFactoryTimeline = asyncHandler(async (req, res) => {
  const period = getPeriod(req.query.period);
  const data = await metricsService.getFactoryTimeline(req.factoryId, period);
  return res.json({
    success: true,
    data,
    meta: { period: period.name, start: period.start, end: period.end }
  });
});

const getFactoryLines = asyncHandler(async (req, res) => {
  const data = await metricsService.getFactoryLines(req.factoryId);
  return res.json({ success: true, data });
});

module.exports = {
  getFactoriesOverview,
  getFactoryDetails,
  getFactoryMetrics,
  getFactoryTimeline,
  getFactoryLines
};
