const {
  useTestDb,
  loginAs,
  authGet,
  Factory,
  Line,
  ProductionMetrics,
  factoryByCode,
  lineByCode
} = require('./helpers');
const { getPeriod } = require('../src/utils/period');

useTestDb();
const period = getPeriod('last_week');
const lossCategories = ['breakdown', 'cleansing', 'changeover', 'idle', 'minorStops', 'speedLoss', 'qualityLoss'];
const closeTo = (actual, expected) => expect(Math.abs(actual - expected)).toBeLessThanOrEqual(0.011);
const sum = (records, field) => records.reduce((total, record) => total + field(record), 0);
const average = (records, field) => sum(records, field) / records.length;
const inPeriod = { timestamp: { $gte: period.start, $lt: period.end } };

async function expectedMetrics(match) {
  return ProductionMetrics.find({ ...match, ...inPeriod }).lean();
}

describe('Dashboard aggregation accuracy', () => {
  let token;
  let cairo;
  let giza;
  let cairoLine;
  let gizaLine;

  beforeAll(async () => {
    token = await loginAs('admin@cocacola.com');
    cairo = await factoryByCode('CAI-01');
    giza = await factoryByCode('GIZ-01');
    cairoLine = await lineByCode(cairo, 'L1');
    gizaLine = await lineByCode(giza, 'L3');
  });

  test.each([
    ['Cairo L1', () => cairoLine],
    ['stopped Giza L3', () => gizaLine]
  ])('%s line summary matches its hourly documents', async (_label, getLine) => {
    const line = getLine();
    const records = await expectedMetrics({ lineId: line._id });
    expect(records.length).toBeGreaterThan(0);

    const response = await authGet(token, `/api/lines/${line._id}?period=last_week`);
    expect(response.status).toBe(200);
    const metrics = response.body.data.metrics;
    expect(metrics.recordCount).toBe(records.length);
    for (const [field, key] of [['bottles', 'bottles'], ['packs', 'packs'], ['pallets', 'pallets']]) {
      expect(metrics.productionVolume[field]).toBe(sum(records, (record) => record.productionVolume[key]));
    }
    for (const category of lossCategories) {
      closeTo(metrics.lossTree[category], sum(records, (record) => record.lossTree[category] || 0));
    }
    for (const field of ['overall', 'availability', 'performance', 'quality']) {
      closeTo(metrics.oee[field], average(records, (record) => record.oee[field]));
    }
    closeTo(metrics.power.kWh, sum(records, (record) => record.power.kWh || 0));
    closeTo(metrics.uptimeSplit.on, (sum(records, (record) => record.uptimeMinutes) / period.minutes) * 100);
    closeTo(metrics.uptimeSplit.on + metrics.uptimeSplit.off, 100);
  });

  test.each([
    ['Cairo', () => cairo],
    ['Giza', () => giza]
  ])('%s factory aggregates records and distinct line count', async (_label, getFactory) => {
    const factory = getFactory();
    const records = await expectedMetrics({ factoryId: factory._id });
    const lineCount = new Set(records.map((record) => String(record.lineId))).size;

    const response = await authGet(token, `/api/factories/${factory._id}?period=last_week`);
    expect(response.status).toBe(200);
    const metrics = response.body.data.metrics;
    expect(metrics.recordCount).toBe(records.length);
    expect(metrics.lineCount).toBe(lineCount);
    expect(metrics.productionVolume.bottles).toBe(sum(records, (record) => record.productionVolume.bottles));
    expect(metrics.productionVolume.packs).toBe(sum(records, (record) => record.productionVolume.packs));
    expect(metrics.productionVolume.pallets).toBe(sum(records, (record) => record.productionVolume.pallets));
    for (const category of lossCategories) {
      closeTo(metrics.lossTree[category], sum(records, (record) => record.lossTree[category] || 0));
    }
    for (const field of ['overall', 'availability', 'performance', 'quality']) {
      closeTo(metrics.oee[field], average(records, (record) => record.oee[field]));
    }
    closeTo(metrics.power.kWh, sum(records, (record) => record.power.kWh || 0));
    closeTo(metrics.uptimeSplit.on, (sum(records, (record) => record.uptimeMinutes) / (period.minutes * lineCount)) * 100);
    closeTo(metrics.uptimeSplit.on + metrics.uptimeSplit.off, 100);
  });

  test('factory overview production matches database sums and OEE values are bounded', async () => {
    const response = await authGet(token, '/api/factories?period=last_week');
    expect(response.status).toBe(200);
    const factories = await Factory.find().lean();
    for (const factory of factories) {
      const records = await expectedMetrics({ factoryId: factory._id });
      const overview = response.body.data.find((item) => item.id === String(factory._id));
      expect(overview.metrics.productionVolume.bottles).toBe(sum(records, (record) => record.productionVolume.bottles));
      for (const key of ['overall', 'availability', 'performance', 'quality']) {
        expect(overview.metrics.oee[key]).toBeGreaterThanOrEqual(0);
        expect(overview.metrics.oee[key]).toBeLessThanOrEqual(100);
      }
    }
  });

  test('SKU production sums to line total and metric series use expected buckets', async () => {
    const line = cairoLine;
    const records = await expectedMetrics({ lineId: line._id });
    const sku = await authGet(token, `/api/lines/${line._id}/production-by-sku?period=last_week`);
    expect(sku.status).toBe(200);
    expect(sku.body.data.every((row) => row.sku && row.sku.length > 0)).toBe(true);
    expect(sum(sku.body.data, (row) => row.productionVolume.bottles)).toBe(sum(records, (record) => record.productionVolume.bottles));

    for (const metric of ['oee', 'mtbf', 'uptime', 'speed', 'cycleTime']) {
      const weekly = await authGet(token, `/api/lines/${line._id}/metrics?period=last_week&metric=${metric}`);
      expect(weekly.status).toBe(200);
      expect(weekly.body.meta).toMatchObject({ interval: 'day', metric });
      expect(weekly.body.data.length).toBeLessThanOrEqual(8);
      expect(weekly.body.data.length).toBeGreaterThan(0);
      const timestamps = weekly.body.data.map((point) => new Date(point.timestamp).getTime());
      expect(timestamps).toEqual([...timestamps].sort((a, b) => a - b));

      const yesterday = await authGet(token, `/api/lines/${line._id}/metrics?period=yesterday&metric=${metric}`);
      expect(yesterday.status).toBe(200);
      expect(yesterday.body.meta.interval).toBe('hour');
      expect(yesterday.body.data.length).toBeGreaterThanOrEqual(1);
      expect(yesterday.body.data.length).toBeLessThanOrEqual(25);
    }
    expect((await authGet(token, `/api/lines/${line._id}/metrics?period=last_week&metric=nope`)).status).toBe(400);
    expect(await Line.countDocuments()).toBeGreaterThan(0);
  });
});
