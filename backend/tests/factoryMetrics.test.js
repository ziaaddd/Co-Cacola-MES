const {
  useTestDb,
  loginAs,
  authGet,
  request,
  app,
  ProductionMetrics,
  factoryByCode,
  lineByCode
} = require('./helpers');
const { getPeriod } = require('../src/utils/period');

useTestDb();

const metrics = ['oee', 'mtbf', 'uptime', 'speed', 'cycleTime'];
const closeTo = (actual, expected) =>
  expect(Math.abs(actual - expected)).toBeLessThanOrEqual(0.011);

function bucketStart(timestamp, interval) {
  const date = new Date(timestamp);
  if (interval === 'day') date.setHours(0, 0, 0, 0);
  else date.setMinutes(0, 0, 0);
  return date;
}

function bucketMinutes(timestamp, period) {
  const interval = period.name === 'last_week' ? 'day' : 'hour';
  const start = bucketStart(timestamp, interval);
  const end = new Date(start);
  if (interval === 'day') end.setDate(end.getDate() + 1);
  else end.setHours(end.getHours() + 1);
  return (
    (Math.min(end.getTime(), period.end.getTime()) -
      Math.max(start.getTime(), period.start.getTime())) /
    60_000
  );
}

function expectedBuckets(records, period) {
  const interval = period.name === 'last_week' ? 'day' : 'hour';
  const buckets = new Map();
  for (const record of records) {
    const timestamp = bucketStart(record.timestamp, interval);
    const key = timestamp.getTime();
    if (!buckets.has(key)) buckets.set(key, { timestamp, records: [] });
    buckets.get(key).records.push(record);
  }

  return [...buckets.values()]
    .sort((a, b) => a.timestamp - b.timestamp)
    .map(({ timestamp, records: bucketRecords }) => {
      const values = (field) => bucketRecords.map(field);
      const average = (field) => {
        const bucketValues = values(field);
        return bucketValues.reduce((sum, value) => sum + value, 0) / bucketValues.length;
      };
      const min = (field) => Math.min(...values(field));
      const max = (field) => Math.max(...values(field));
      const lineCount = new Set(bucketRecords.map((record) => String(record.lineId))).size;
      const uptimeMinutes =
        bucketRecords.reduce((sum, record) => sum + record.uptimeMinutes, 0) / lineCount;

      return {
        timestamp,
        recordCount: bucketRecords.length,
        lineCount,
        oee: average((record) => record.oee.overall),
        availability: average((record) => record.oee.availability),
        performance: average((record) => record.oee.performance),
        quality: average((record) => record.oee.quality),
        mtbf: average((record) => record.mtbf),
        speed: {
          avg: average((record) => record.speed.actual),
          min: min((record) => record.speed.actual),
          max: max((record) => record.speed.actual)
        },
        cycleTime: {
          avg: average((record) => record.cycleTime.avg),
          min: min((record) => record.cycleTime.min),
          max: max((record) => record.cycleTime.max)
        },
        uptimeMinutes,
        onPercent: (uptimeMinutes / bucketMinutes(timestamp, period)) * 100
      };
    });
}

describe('Factory metrics time series', () => {
  let adminToken;
  let managerToken;
  let cairo;
  let giza;
  let cairoLine;

  beforeAll(async () => {
    [adminToken, managerToken] = await Promise.all([
      loginAs('admin@cocacola.com'),
      loginAs('manager@cocacola.com')
    ]);
    cairo = await factoryByCode('CAI-01');
    giza = await factoryByCode('GIZ-01');
    cairoLine = await lineByCode(cairo, 'L1');
  });

  test('returns hourly and daily series with the line point shape plus lineCount', async () => {
    const yesterday = getPeriod('yesterday');
    const hourly = await authGet(
      adminToken,
      `/api/factories/${cairo._id}/metrics?period=yesterday`
    );
    expect(hourly.status).toBe(200);
    expect(hourly.body.meta).toEqual({
      period: 'yesterday',
      metric: 'oee',
      interval: 'hour',
      start: yesterday.start.toISOString(),
      end: yesterday.end.toISOString()
    });
    expect(hourly.body.data.length).toBeGreaterThan(0);
    expect(hourly.body.data.length).toBeLessThanOrEqual(25);
    expect(Object.keys(hourly.body.data[0])).toEqual([
      'timestamp',
      'recordCount',
      'oee',
      'availability',
      'performance',
      'quality',
      'mtbf',
      'speed',
      'cycleTime',
      'uptimeMinutes',
      'onPercent',
      'value',
      'lineCount'
    ]);

    const weekly = await authGet(
      adminToken,
      `/api/factories/${cairo._id}/metrics?period=last_week`
    );
    expect(weekly.status).toBe(200);
    expect(weekly.body.meta).toMatchObject({
      period: 'last_week',
      metric: 'oee',
      interval: 'day'
    });
    expect(weekly.body.data.length).toBeGreaterThan(0);
    expect(weekly.body.data.length).toBeLessThanOrEqual(8);

    const defaultPeriod = await authGet(
      adminToken,
      `/api/factories/${cairo._id}/metrics`
    );
    expect(defaultPeriod.status).toBe(200);
    expect(defaultPeriod.body.meta).toMatchObject({
      period: 'today',
      metric: 'oee',
      interval: 'hour'
    });
  });

  test.each(['CAI-01', 'GIZ-01'])(
    '%s series aggregates records and uptime by bucket',
    async (factoryCode) => {
      const factory = await factoryByCode(factoryCode);
      const period = getPeriod('last_week');
      const records = await ProductionMetrics.find({
        factoryId: factory._id,
        timestamp: { $gte: period.start, $lt: period.end }
      })
        .lean()
        .exec();
      const expected = expectedBuckets(records, period);
      expect(expected.length).toBeGreaterThanOrEqual(2);

      const response = await authGet(
        adminToken,
        `/api/factories/${factory._id}/metrics?period=last_week&metric=oee`
      );
      expect(response.status).toBe(200);
      expect(response.body.data).toHaveLength(expected.length);

      for (const [index, point] of response.body.data.entries()) {
        const bucket = expected[index];
        expect(new Date(point.timestamp).getTime()).toBe(bucket.timestamp.getTime());
        expect(point.recordCount).toBe(bucket.recordCount);
        expect(point.lineCount).toBe(bucket.lineCount);
        for (const field of ['oee', 'availability', 'performance', 'quality', 'mtbf']) {
          closeTo(point[field], bucket[field]);
        }
        for (const field of ['avg', 'min', 'max']) {
          closeTo(point.speed[field], bucket.speed[field]);
          closeTo(point.cycleTime[field], bucket.cycleTime[field]);
        }
        closeTo(point.uptimeMinutes, bucket.uptimeMinutes);
        closeTo(point.onPercent, bucket.onPercent);
      }

      const summary = await authGet(
        adminToken,
        `/api/factories/${factory._id}?period=last_week`
      );
      expect(summary.status).toBe(200);
      const weightedOnPercent = response.body.data.reduce(
        (sum, point, index) =>
          sum + point.onPercent * bucketMinutes(expected[index].timestamp, period),
        0
      ) / period.minutes;
      expect(
        Math.abs(weightedOnPercent - summary.body.data.metrics.uptimeSplit.on)
      ).toBeLessThanOrEqual(0.5);
    }
  );

  test.each(metrics)('accepts metric=%s and selects its value', async (metric) => {
    const response = await authGet(
      adminToken,
      `/api/factories/${cairo._id}/metrics?period=last_week&metric=${metric}`
    );
    expect(response.status).toBe(200);
    expect(response.body.meta.metric).toBe(metric);
    const valueFor = {
      oee: (point) => point.oee,
      mtbf: (point) => point.mtbf,
      uptime: (point) => point.onPercent,
      speed: (point) => point.speed.avg,
      cycleTime: (point) => point.cycleTime.avg
    };
    for (const point of response.body.data) {
      expect(point.value).toBe(valueFor[metric](point));
    }
  });

  test('preserves the line series response shape and selected values', async () => {
    const response = await authGet(
      adminToken,
      `/api/lines/${cairoLine._id}/metrics?period=last_week&metric=speed`
    );
    expect(response.status).toBe(200);
    expect(response.body.meta).toMatchObject({ metric: 'speed', interval: 'day' });
    expect(response.body.data.length).toBeGreaterThan(0);
    const point = response.body.data[0];
    expect(Object.keys(point)).toEqual([
      'timestamp',
      'recordCount',
      'oee',
      'availability',
      'performance',
      'quality',
      'mtbf',
      'speed',
      'cycleTime',
      'uptimeMinutes',
      'onPercent',
      'value'
    ]);
    expect(point.value).toBe(point.speed.avg);
    expect(point.recordCount).toBeGreaterThan(0);
  });

  test('applies metric, period, id, authentication, and factory access validation', async () => {
    expect(
      (await authGet(adminToken, `/api/factories/${cairo._id}/metrics?metric=nope`)).status
    ).toBe(400);
    expect(
      (await authGet(adminToken, `/api/factories/${cairo._id}/metrics?period=nope`)).status
    ).toBe(400);
    expect(
      (await authGet(managerToken, `/api/factories/${cairo._id}/metrics`)).status
    ).toBe(200);
    expect(
      (await authGet(managerToken, `/api/factories/${giza._id}/metrics`)).status
    ).toBe(403);
    expect((await request(app).get(`/api/factories/${cairo._id}/metrics`)).status).toBe(401);
    expect((await authGet(adminToken, '/api/factories/not-an-id/metrics')).status).toBe(400);
    expect(
      (await authGet(adminToken, '/api/factories/aaaaaaaaaaaaaaaaaaaaaaaa/metrics')).status
    ).toBe(404);
  });
});
