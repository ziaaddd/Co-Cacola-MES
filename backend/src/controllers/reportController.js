const mongoose = require('mongoose');
const Report = require('../models/Report');
const asyncHandler = require('../middlewares/asyncHandler');
const { getScopedFactoryId } = require('../middlewares/auth');
const { parsePagination } = require('../utils/pagination');

const getReports = asyncHandler(async (req, res) => {
  const factoryId = req.query.factoryId;
  const type = req.query.type;
  const { page, limit } = parsePagination(req.query);
  const normalizedFactoryId = factoryId
    ? new mongoose.Types.ObjectId(factoryId).toString()
    : null;
  const scopedFactoryId = getScopedFactoryId(req);
  if (normalizedFactoryId && scopedFactoryId && scopedFactoryId !== normalizedFactoryId) {
    return res.status(403).json({ success: false, message: 'Access to this factory is forbidden' });
  }

  const filter = {};
  if (scopedFactoryId) filter.factoryId = scopedFactoryId;
  else if (normalizedFactoryId) filter.factoryId = normalizedFactoryId;
  if (type) filter.type = type;

  const [reports, total] = await Promise.all([
    Report.find(filter)
      .select('title type factoryId lineId generatedBy fileUrl period createdAt')
      .populate('generatedBy', 'name')
      .populate('factoryId', 'name')
      .sort({ createdAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
      .exec(),
    Report.countDocuments(filter).exec()
  ]);

  const data = reports.map((report) => ({
    id: String(report._id),
    title: report.title,
    type: report.type,
    factory: report.factoryId
      ? { id: String(report.factoryId._id), name: report.factoryId.name }
      : null,
    lineId: report.lineId ? String(report.lineId) : null,
    generatedBy: report.generatedBy
      ? { id: String(report.generatedBy._id), name: report.generatedBy.name }
      : null,
    fileUrl: report.fileUrl ?? null,
    period: { start: report.period.start, end: report.period.end },
    createdAt: report.createdAt
  }));

  return res.json({
    success: true,
    data,
    meta: { page, limit, total, totalPages: Math.ceil(total / limit) }
  });
});

module.exports = { getReports };
