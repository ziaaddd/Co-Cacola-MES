const Factory = require('../models/Factory');
const Line = require('../models/Line');
const Machine = require('../models/Machine');
const ProductionMetrics = require('../models/ProductionMetrics');

const LOSS_CATEGORIES = [
  'breakdown',
  'cleansing',
  'changeover',
  'idle',
  'minorStops',
  'speedLoss',
  'qualityLoss'
];

const metricSummaryGroup = [
  {
    $group: {
      _id: null,
      recordCount: { $sum: 1 },
      lineIds: { $addToSet: '$lineId' },
      bottles: { $sum: { $ifNull: ['$productionVolume.bottles', 0] } },
      packs: { $sum: { $ifNull: ['$productionVolume.packs', 0] } },
      pallets: { $sum: { $ifNull: ['$productionVolume.pallets', 0] } },
      oeeOverall: { $avg: '$oee.overall' },
      oeeAvailability: { $avg: '$oee.availability' },
      oeePerformance: { $avg: '$oee.performance' },
      oeeQuality: { $avg: '$oee.quality' },
      speedActual: { $avg: '$speed.actual' },
      speedTarget: { $avg: '$speed.target' },
      speedMin: { $min: '$speed.actual' },
      speedMax: { $max: '$speed.actual' },
      cycleAvg: { $avg: '$cycleTime.avg' },
      cycleMin: { $min: '$cycleTime.min' },
      cycleMax: { $max: '$cycleTime.max' },
      ...Object.fromEntries(
        LOSS_CATEGORIES.map((category) => [
          `loss_${category}`,
          { $sum: { $ifNull: [`$lossTree.${category}`, 0] } }
        ])
      ),
      energyPerLiter: { $avg: '$usageKpi.energyPerLiter' },
      energyPerBottle: { $avg: '$usageKpi.energyPerBottle' },
      waterPerLiter: { $avg: '$usageKpi.waterPerLiter' },
      waterPerBottle: { $avg: '$usageKpi.waterPerBottle' },
      powerKwh: { $sum: { $ifNull: ['$power.kWh', 0] } },
      powerFactor: { $avg: '$power.powerFactor' },
      uptimeTotal: { $sum: { $ifNull: ['$uptimeMinutes', 0] } },
      uptimeAvg: { $avg: '$uptimeMinutes' },
      uptimeMin: { $min: '$uptimeMinutes' },
      uptimeMax: { $max: '$uptimeMinutes' },
      mtbf: { $avg: '$mtbf' }
    }
  }
];

function rounded(expression) {
  return { $round: [{ $ifNull: [expression, 0] }, 2] };
}

function metricsSummaryProject(periodMinutes) {
  const totalScopeMinutes = { $multiply: [periodMinutes, { $size: '$lineIds' }] };
  return {
    $project: {
      _id: 0,
      recordCount: 1,
      lineCount: { $size: '$lineIds' },
      productionVolume: { bottles: '$bottles', packs: '$packs', pallets: '$pallets' },
      oee: {
        overall: rounded('$oeeOverall'),
        availability: rounded('$oeeAvailability'),
        performance: rounded('$oeePerformance'),
        quality: rounded('$oeeQuality')
      },
      speed: {
        actual: rounded('$speedActual'),
        target: rounded('$speedTarget'),
        min: rounded('$speedMin'),
        max: rounded('$speedMax')
      },
      cycleTime: {
        avg: rounded('$cycleAvg'),
        min: rounded('$cycleMin'),
        max: rounded('$cycleMax')
      },
      lossTree: Object.fromEntries(
        LOSS_CATEGORIES.map((category) => [category, rounded(`$loss_${category}`)])
      ),
      usageKpi: {
        energyPerLiter: rounded('$energyPerLiter'),
        energyPerBottle: rounded('$energyPerBottle'),
        waterPerLiter: rounded('$waterPerLiter'),
        waterPerBottle: rounded('$waterPerBottle')
      },
      power: {
        kWh: rounded('$powerKwh'),
        powerFactor: rounded('$powerFactor')
      },
      uptimeMinutes: {
        total: rounded('$uptimeTotal'),
        avg: rounded('$uptimeAvg'),
        min: rounded('$uptimeMin'),
        max: rounded('$uptimeMax')
      },
      uptimeSplit: {
        on: rounded(
          periodMinutes > 0
            ? { $multiply: [{ $divide: ['$uptimeTotal', totalScopeMinutes] }, 100] }
            : 0
        ),
        off: rounded(
          periodMinutes > 0
            ? {
                $subtract: [
                  100,
                  { $multiply: [{ $divide: ['$uptimeTotal', totalScopeMinutes] }, 100] }
                ]
              }
            : 100
        )
      },
      mtbf: rounded('$mtbf')
    }
  };
}

function metricsRangeLookup({ period, periodMinutes, foreignField, outputField }) {
  return {
    $lookup: {
      from: ProductionMetrics.collection.name,
      let: { scopeId: '$_id' },
      pipeline: [
        {
          $match: {
            $expr: {
              $and: [
                { $eq: [`$${foreignField}`, '$$scopeId'] },
                { $gte: ['$timestamp', period.start] },
                { $lt: ['$timestamp', period.end] }
              ]
            }
          }
        },
        ...metricSummaryGroup,
        metricsSummaryProject(periodMinutes)
      ],
      as: outputField
    }
  };
}

function factoryOverviewPipeline(period, factoryId = null) {
  const pipeline = [];
  const endOfCurrentHour = new Date();
  endOfCurrentHour.setMinutes(0, 0, 0);
  if (factoryId) pipeline.push({ $match: { _id: factoryId } });

  pipeline.push(
    {
      $lookup: {
        from: Line.collection.name,
        let: { factoryId: '$_id' },
        pipeline: [
          { $match: { $expr: { $eq: ['$factoryId', '$$factoryId'] } } },
          {
            $group: {
              _id: null,
              total: { $sum: 1 },
              active: { $sum: { $cond: [{ $eq: ['$status', 'active'] }, 1, 0] } }
            }
          }
        ],
        as: 'lineCounts'
      }
    },
    metricsRangeLookup({
      period,
      periodMinutes: period.minutes,
      foreignField: 'factoryId',
      outputField: 'periodMetrics'
    }),
    {
      $lookup: {
        from: ProductionMetrics.collection.name,
        let: { factoryId: '$_id' },
        pipeline: [
          {
            $match: {
              $expr: {
                $and: [
                  { $eq: ['$factoryId', '$$factoryId'] },
                  { $gte: ['$timestamp', period.start] },
                  { $lt: ['$timestamp', period.end] },
                  { $lt: ['$timestamp', endOfCurrentHour] }
                ]
              }
            }
          },
          {
            $group: {
              _id: '$timestamp',
              bottles: { $sum: { $ifNull: ['$productionVolume.bottles', 0] } },
              packs: { $sum: { $ifNull: ['$productionVolume.packs', 0] } },
              pallets: { $sum: { $ifNull: ['$productionVolume.pallets', 0] } },
              speed: { $avg: '$speed.actual' },
              cycleTime: { $avg: '$cycleTime.avg' }
            }
          },
          { $sort: { _id: -1 } },
          { $limit: 1 },
          {
            $project: {
              _id: 0,
              timestamp: '$_id',
              productionVolume: { bottles: '$bottles', packs: '$packs', pallets: '$pallets' },
              speed: { $round: [{ $ifNull: ['$speed', 0] }, 2] },
              cycleTime: { $round: [{ $ifNull: ['$cycleTime', 0] }, 2] }
            }
          }
        ],
        as: 'lastCompletedHour'
      }
    },
    {
      $project: {
        _id: 0,
        id: { $toString: '$_id' },
        name: 1,
        code: 1,
        location: 1,
        status: 1,
        totalCapacity: 1,
        activeLines: { $ifNull: [{ $arrayElemAt: ['$lineCounts.active', 0] }, 0] },
        totalLines: { $ifNull: [{ $arrayElemAt: ['$lineCounts.total', 0] }, 0] },
        activeLineRatio: {
          $round: [
            {
              $cond: [
                { $gt: [{ $ifNull: [{ $arrayElemAt: ['$lineCounts.total', 0] }, 0] }, 0] },
                {
                  $multiply: [
                    {
                      $divide: [
                        { $ifNull: [{ $arrayElemAt: ['$lineCounts.active', 0] }, 0] },
                        { $arrayElemAt: ['$lineCounts.total', 0] }
                      ]
                    },
                    100
                  ]
                },
                0
              ]
            },
            2
          ]
        },
        metrics: { $arrayElemAt: ['$periodMetrics', 0] },
        lastCompletedHour: { $ifNull: [{ $arrayElemAt: ['$lastCompletedHour', 0] }, null] }
      }
    },
    { $sort: { name: 1 } }
  );
  return pipeline;
}

async function getFactoriesOverview(period, factoryId = null) {
  return Factory.aggregate(factoryOverviewPipeline(period, factoryId)).exec();
}

async function getFactoryDetails(factoryId, period) {
  const result = await Factory.aggregate([
    { $match: { _id: factoryId } },
    {
      $lookup: {
        from: Line.collection.name,
        let: { factoryId: '$_id' },
        pipeline: [
          { $match: { $expr: { $eq: ['$factoryId', '$$factoryId'] } } },
          { $sort: { lineCode: 1 } },
          {
            $project: {
              _id: 0,
              id: { $toString: '$_id' },
              factoryId: { $toString: '$factoryId' },
              name: 1,
              lineCode: 1,
              status: 1,
              designedSpeed: 1
            }
          }
        ],
        as: 'lines'
      }
    },
    metricsRangeLookup({
      period,
      periodMinutes: period.minutes,
      foreignField: 'factoryId',
      outputField: 'metrics'
    }),
    {
      $project: {
        _id: 0,
        factory: {
          id: { $toString: '$_id' },
          name: '$name',
          code: '$code',
          location: '$location',
          status: '$status',
          totalCapacity: '$totalCapacity'
        },
        lines: 1,
        metrics: { $ifNull: [{ $arrayElemAt: ['$metrics', 0] }, null] }
      }
    }
  ]).exec();
  return result[0] || null;
}

function timelinePipeline(match, period) {
  return [
    { $match: match },
    { $match: { timestamp: { $gte: period.start, $lt: period.end } } },
    { $unwind: '$statusTimeline' },
    { $sort: { lineId: 1, 'statusTimeline.startedAt': 1 } },
    {
      $group: {
        _id: '$lineId',
        events: {
          $push: {
            status: '$statusTimeline.status',
            startedAt: '$statusTimeline.startedAt',
            endedAt: '$statusTimeline.endedAt',
            reason: '$statusTimeline.reason'
          }
        }
      }
    },
    {
      $project: {
        events: {
          $reduce: {
            input: '$events',
            initialValue: [],
            in: {
              $let: {
                vars: {
                  count: { $size: '$$value' },
                  previous: { $arrayElemAt: ['$$value', -1] }
                },
                in: {
                  $cond: [
                    {
                      $and: [
                        { $gt: ['$$count', 0] },
                        { $eq: ['$$previous.status', '$$this.status'] }
                      ]
                    },
                    {
                      $concatArrays: [
                        { $slice: ['$$value', { $subtract: ['$$count', 1] }] },
                        [
                          {
                            $mergeObjects: [
                              '$$previous',
                              { endedAt: '$$this.endedAt' }
                            ]
                          }
                        ]
                      ]
                    },
                    { $concatArrays: ['$$value', ['$$this']] }
                  ]
                }
              }
            }
          }
        }
      }
    },
    {
      $lookup: {
        from: Line.collection.name,
        localField: '_id',
        foreignField: '_id',
        as: 'line'
      }
    },
    { $unwind: '$line' },
    {
      $project: {
        _id: 0,
        lineId: { $toString: '$_id' },
        name: '$line.name',
        lineCode: '$line.lineCode',
        statusTimeline: '$events'
      }
    },
    { $sort: { lineCode: 1 } }
  ];
}

async function getFactoryTimeline(factoryId, period) {
  return ProductionMetrics.aggregate(
    timelinePipeline({ factoryId }, period)
  ).exec();
}

async function getLineTimeline(lineId, period) {
  const result = await ProductionMetrics.aggregate(timelinePipeline({ lineId }, period)).exec();
  return result[0]?.statusTimeline || [];
}

async function getFactoryLines(factoryId) {
  return Line.find({ factoryId })
    .select('_id name lineCode status')
    .sort({ lineCode: 1 })
    .lean()
    .exec()
    .then((lines) =>
      lines.map((line) => ({
        id: String(line._id),
        name: line.name,
        lineCode: line.lineCode,
        status: line.status
      }))
    );
}

async function getLineDetails(lineId, period) {
  const result = await Line.aggregate([
    { $match: { _id: lineId } },
    {
      $lookup: {
        from: Machine.collection.name,
        let: { lineId: '$_id' },
        pipeline: [
          { $match: { $expr: { $eq: ['$lineId', '$$lineId'] } } },
          { $sort: { name: 1 } },
          {
            $project: {
              _id: 0,
              name: 1,
              type: 1,
              status: 1,
              mtbf: 1,
              uptime: 1
            }
          }
        ],
        as: 'machines'
      }
    },
    metricsRangeLookup({
      period,
      periodMinutes: period.minutes,
      foreignField: 'lineId',
      outputField: 'metrics'
    }),
    {
      $project: {
        _id: 0,
        line: {
          id: { $toString: '$_id' },
          factoryId: { $toString: '$factoryId' },
          name: '$name',
          lineCode: '$lineCode',
          status: '$status',
          designedSpeed: '$designedSpeed'
        },
        machines: 1,
        metrics: { $ifNull: [{ $arrayElemAt: ['$metrics', 0] }, null] }
      }
    }
  ]).exec();
  return result[0] || null;
}

async function getMetricsSeries(match, period, metric) {
  const isFactorySeries = Object.prototype.hasOwnProperty.call(match, 'factoryId');
  const unit = period.name === 'last_week' ? 'day' : 'hour';
  const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  const bucketEnd = {
    $dateAdd: { startDate: '$_id', unit, amount: 1, timezone }
  };
  const effectiveEnd = { $min: [bucketEnd, period.end] };
  const effectiveStart = { $max: ['$_id', period.start] };
  const bucketMinutes = {
    $divide: [{ $subtract: [effectiveEnd, effectiveStart] }, 60_000]
  };
  const uptimeMinutes = isFactorySeries
    ? { $divide: ['$uptimeMinutes', { $size: '$lineIds' }] }
    : '$uptimeMinutes';

  return ProductionMetrics.aggregate([
    { $match: { ...match, timestamp: { $gte: period.start, $lt: period.end } } },
    {
      $group: {
        _id: { $dateTrunc: { date: '$timestamp', unit, timezone } },
        recordCount: { $sum: 1 },
        lineIds: { $addToSet: '$lineId' },
        oee: { $avg: '$oee.overall' },
        availability: { $avg: '$oee.availability' },
        performance: { $avg: '$oee.performance' },
        quality: { $avg: '$oee.quality' },
        mtbf: { $avg: '$mtbf' },
        speedAvg: { $avg: '$speed.actual' },
        speedMin: { $min: '$speed.actual' },
        speedMax: { $max: '$speed.actual' },
        cycleAvg: { $avg: '$cycleTime.avg' },
        cycleMin: { $min: '$cycleTime.min' },
        cycleMax: { $max: '$cycleTime.max' },
        uptimeMinutes: { $sum: { $ifNull: ['$uptimeMinutes', 0] } }
      }
    },
    {
      $project: {
        _id: 0,
        timestamp: '$_id',
        recordCount: 1,
        oee: { $round: [{ $ifNull: ['$oee', 0] }, 2] },
        availability: { $round: [{ $ifNull: ['$availability', 0] }, 2] },
        performance: { $round: [{ $ifNull: ['$performance', 0] }, 2] },
        quality: { $round: [{ $ifNull: ['$quality', 0] }, 2] },
        mtbf: { $round: [{ $ifNull: ['$mtbf', 0] }, 2] },
        lineCount: { $size: '$lineIds' },
        speed: {
          avg: { $round: [{ $ifNull: ['$speedAvg', 0] }, 2] },
          min: { $round: [{ $ifNull: ['$speedMin', 0] }, 2] },
          max: { $round: [{ $ifNull: ['$speedMax', 0] }, 2] }
        },
        cycleTime: {
          avg: { $round: [{ $ifNull: ['$cycleAvg', 0] }, 2] },
          min: { $round: [{ $ifNull: ['$cycleMin', 0] }, 2] },
          max: { $round: [{ $ifNull: ['$cycleMax', 0] }, 2] }
        },
        uptimeMinutes: { $round: [uptimeMinutes, 2] },
        onPercent: {
          $round: [
            {
              $cond: [
                { $gt: [bucketMinutes, 0] },
                { $multiply: [{ $divide: [uptimeMinutes, bucketMinutes] }, 100] },
                0
              ]
            },
            2
          ]
        }
      }
    },
    { $sort: { timestamp: 1 } }
  ]).then((points) =>
    points.map((point) => {
      const { lineCount, ...linePoint } = point;
      const result = {
        ...linePoint,
        value:
          metric === 'oee'
            ? point.oee
            : metric === 'mtbf'
              ? point.mtbf
              : metric === 'uptime'
                ? point.onPercent
                : metric === 'speed'
                  ? point.speed.avg
                  : point.cycleTime.avg
      };
      return isFactorySeries ? { ...result, lineCount } : result;
    })
  );
}

async function getFactoryMetricsSeries(factoryId, period, metric) {
  return getMetricsSeries({ factoryId }, period, metric);
}

async function getLineMetricsSeries(lineId, period, metric) {
  return getMetricsSeries({ lineId }, period, metric);
}

async function getProductionBySku(lineId, period) {
  return ProductionMetrics.aggregate([
    { $match: { lineId, timestamp: { $gte: period.start, $lt: period.end } } },
    {
      $group: {
        _id: '$sku',
        bottles: { $sum: { $ifNull: ['$productionVolume.bottles', 0] } },
        packs: { $sum: { $ifNull: ['$productionVolume.packs', 0] } },
        pallets: { $sum: { $ifNull: ['$productionVolume.pallets', 0] } }
      }
    },
    {
      $project: {
        _id: 0,
        sku: '$_id',
        productionVolume: { bottles: '$bottles', packs: '$packs', pallets: '$pallets' }
      }
    },
    { $sort: { 'productionVolume.bottles': -1, sku: 1 } }
  ]).exec();
}

module.exports = {
  getFactoriesOverview,
  getFactoryDetails,
  getFactoryTimeline,
  getFactoryLines,
  getLineDetails,
  getLineTimeline,
  getFactoryMetricsSeries,
  getLineMetricsSeries,
  getProductionBySku
};
