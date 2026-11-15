const metricsService = require('../services/metricsService');
const Planning = require('../models/Planning');
const asyncHandler = require('../middlewares/asyncHandler');
const { getPeriod } = require('../utils/period');

const getLineDetails = asyncHandler(async (req, res) => {
  const period = getPeriod(req.query.period);
  const data = await metricsService.getLineDetails(req.line._id, period);
  if (!data) return res.status(404).json({ success: false, message: 'Line not found' });

  return res.json({
    success: true,
    data,
    meta: { period: period.name, start: period.start, end: period.end }
  });
});

const getLineMetrics = asyncHandler(async (req, res) => {
  const period = getPeriod(req.query.period);
  const metric = req.query.metric || 'oee';
  const supportedMetrics = ['oee', 'mtbf', 'uptime', 'speed', 'cycleTime'];
  if (!supportedMetrics.includes(metric)) {
    return res.status(400).json({
      success: false,
      message: `Invalid metric. Expected one of: ${supportedMetrics.join(', ')}`
    });
  }

  const data = await metricsService.getLineMetricsSeries(req.line._id, period, metric);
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

const getLineTimeline = asyncHandler(async (req, res) => {
  const period = getPeriod(req.query.period);
  const data = await metricsService.getLineTimeline(req.line._id, period);
  return res.json({
    success: true,
    data: { lineId: String(req.line._id), statusTimeline: data },
    meta: { period: period.name, start: period.start, end: period.end }
  });
});

const getProductionBySku = asyncHandler(async (req, res) => {
  const period = getPeriod(req.query.period);
  const data = await metricsService.getProductionBySku(req.line._id, period);
  return res.json({
    success: true,
    data,
    meta: { period: period.name, start: period.start, end: period.end }
  });
});

const getLinePlanning = asyncHandler(async (req, res) => {
  const plans = await Planning.find({
    lineId: req.line._id,
    status: { $in: ['in_progress', 'planned'] }
  })
    .sort({ startTime: 1 })
    .lean()
    .exec();

  const data = plans.map((plan) => ({
    id: String(plan._id),
    lineId: String(plan.lineId),
    productSKU: plan.productSKU,
    targetQuantity: plan.targetQuantity,
    producedQuantity: plan.producedQuantity,
    startTime: plan.startTime,
    endTime: plan.endTime,
    status: plan.status,
    progress:
      plan.targetQuantity > 0
        ? Number(((plan.producedQuantity / plan.targetQuantity) * 100).toFixed(2))
        : 0
  }));
  return res.json({ success: true, data });
});

module.exports = {
  getLineDetails,
  getLineMetrics,
  getLineTimeline,
  getProductionBySku,
  getLinePlanning
};
