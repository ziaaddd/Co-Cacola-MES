const Factory = require('../models/Factory');
const Line = require('../models/Line');
const Machine = require('../models/Machine');

function machineJoins() {
  return [
    {
      $lookup: {
        from: Line.collection.name,
        localField: 'lineId',
        foreignField: '_id',
        as: 'line'
      }
    },
    { $unwind: '$line' },
    {
      $lookup: {
        from: Factory.collection.name,
        localField: 'line.factoryId',
        foreignField: '_id',
        as: 'factory'
      }
    },
    { $unwind: '$factory' }
  ];
}

function machineProjection(includeLineStatus = false) {
  return {
    $project: {
      _id: 0,
      id: { $toString: '$_id' },
      name: 1,
      type: 1,
      status: 1,
      mtbf: 1,
      uptime: 1,
      line: {
        id: { $toString: '$line._id' },
        name: '$line.name',
        lineCode: '$line.lineCode',
        ...(includeLineStatus ? { status: '$line.status' } : {})
      },
      factory: {
        id: { $toString: '$factory._id' },
        name: '$factory.name',
        code: '$factory.code'
      }
    }
  };
}

async function validateRequestedScope({ factoryId, lineId, assignedFactory }) {
  if (assignedFactory && factoryId && String(factoryId) !== String(assignedFactory)) {
    const error = new Error('Access to this factory is forbidden');
    error.statusCode = 403;
    throw error;
  }

  if (factoryId) {
    const factory = await Factory.findById(factoryId).select('_id').lean();
    if (!factory) {
      const error = new Error('Factory not found');
      error.statusCode = 404;
      throw error;
    }
  }

  if (lineId) {
    const line = await Line.findById(lineId).select('_id factoryId').lean();
    if (!line) {
      const error = new Error('Line not found');
      error.statusCode = 404;
      throw error;
    }
    if (assignedFactory && String(line.factoryId) !== String(assignedFactory)) {
      const error = new Error('Access to this line is forbidden');
      error.statusCode = 403;
      throw error;
    }
    if (factoryId && String(line.factoryId) !== String(factoryId)) {
      const error = new Error('lineId does not belong to factoryId');
      error.statusCode = 400;
      throw error;
    }
  }
}

async function listMachines({ filters, page, limit, assignedFactory }) {
  await validateRequestedScope({
    factoryId: filters.factoryId,
    lineId: filters.lineId,
    assignedFactory
  });

  const match = {};
  if (filters.factoryId || assignedFactory) {
    match['factory._id'] = filters.factoryId || assignedFactory;
  }
  if (filters.lineId) match['line._id'] = filters.lineId;
  if (filters.status) match.status = filters.status;
  if (filters.type) match.type = filters.type;

  const [result = { items: [], summary: [] }] = await Machine.aggregate([
    ...machineJoins(),
    { $match: match },
    {
      $facet: {
        items: [
          { $sort: { 'factory.name': 1, 'line.lineCode': 1, name: 1 } },
          { $skip: (page - 1) * limit },
          { $limit: limit },
          machineProjection()
        ],
        summary: [{ $group: { _id: '$status', count: { $sum: 1 } } }]
      }
    }
  ]).exec();

  const statusCounts = Object.fromEntries(
    Machine.schema.path('status').enumValues.map((status) => [status, 0])
  );
  for (const item of result.summary) {
    statusCounts[item._id] = item.count;
  }

  return {
    data: result.items,
    total: Object.values(statusCounts).reduce((total, count) => total + count, 0),
    statusCounts
  };
}

async function getMachineById(id) {
  const [machine] = await Machine.aggregate([
    { $match: { _id: id } },
    ...machineJoins(),
    machineProjection(true)
  ]).exec();
  return machine || null;
}

module.exports = { listMachines, getMachineById };
