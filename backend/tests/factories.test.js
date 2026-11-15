const {
  useTestDb,
  loginAs,
  authGet,
  Factory,
  Line,
  factoryByCode
} = require('./helpers');
const { getPeriod } = require('../src/utils/period');

useTestDb();
const period = getPeriod('last_week');

describe('Factory endpoints', () => {
  let token;
  let cairo;
  beforeAll(async () => {
    token = await loginAs('admin@cocacola.com');
    cairo = await factoryByCode('CAI-01');
  });

  test('overview includes all factories and valid line ratios', async () => {
    const response = await authGet(token, '/api/factories?period=last_week');
    expect(response.status).toBe(200);
    expect(response.body.data).toHaveLength(await Factory.countDocuments());
    for (const factory of response.body.data) {
      expect(factory).toMatchObject({
        id: expect.any(String),
        name: expect.any(String),
        code: expect.any(String),
        activeLines: expect.any(Number),
        totalLines: expect.any(Number),
        activeLineRatio: expect.any(Number),
        metrics: expect.any(Object)
      });
      expect(factory.activeLines).toBeLessThanOrEqual(factory.totalLines);
      expect(factory.activeLineRatio).toBeGreaterThanOrEqual(0);
      expect(factory.activeLineRatio).toBeLessThanOrEqual(100);
    }
    expect(response.body.meta).toMatchObject({ period: 'last_week' });
    expect(response.body.meta.start).toBe(period.start.toISOString());
  });

  test('factory details and line list match the database', async () => {
    const details = await authGet(token, `/api/factories/${cairo._id}?period=last_week`);
    expect(details.status).toBe(200);
    expect(details.body.data).toHaveProperty('factory');
    expect(details.body.data).toHaveProperty('lines');
    expect(details.body.data.metrics).toHaveProperty('lossTree');
    expect(details.body.data.metrics).toHaveProperty('uptimeSplit');

    const lines = await authGet(token, `/api/factories/${cairo._id}/lines`);
    expect(lines.status).toBe(200);
    expect(lines.body.data).toHaveLength(await Line.countDocuments({ factoryId: cairo._id }));
  });
});
