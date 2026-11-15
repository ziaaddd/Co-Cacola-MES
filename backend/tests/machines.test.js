const {
  useTestDb,
  request,
  app,
  loginAs,
  authGet,
  Machine,
  factoryByCode,
  lineByCode,
  machineOfFactory
} = require('./helpers');
const { machineStatuses } = require('../src/validators/machineValidator');

useTestDb();

describe('Machine read endpoints', () => {
  let adminToken;
  let managerToken;
  let cairo;
  let giza;
  let cairoLine;
  let gizaLine;
  let machine;

  beforeAll(async () => {
    [adminToken, managerToken] = await Promise.all([
      loginAs('admin@cocacola.com'),
      loginAs('manager@cocacola.com')
    ]);
    cairo = await factoryByCode('CAI-01');
    giza = await factoryByCode('GIZ-01');
    cairoLine = await lineByCode(cairo, 'L1');
    gizaLine = await lineByCode(giza, 'L1');
    machine = await machineOfFactory(cairo);
  });

  test('admin list totals and status counts match the database', async () => {
    const response = await authGet(adminToken, '/api/machines');
    expect(response.status).toBe(200);
    expect(response.body.meta.total).toBe(await Machine.countDocuments());
    expect(Object.keys(response.body.meta.statusCounts).sort()).toEqual([...machineStatuses].sort());
    expect(Object.values(response.body.meta.statusCounts).reduce((a, b) => a + b, 0)).toBe(response.body.meta.total);
    expect((await request(app).get('/api/machines')).status).toBe(401);
  });

  test('filters by status, type, and line', async () => {
    const sample = (await Machine.findOne().lean());
    const queries = [
      `status=${sample.status}`,
      `type=${sample.type}`,
      `lineId=${sample.lineId}`
    ];
    for (const query of queries) {
      const response = await authGet(adminToken, `/api/machines?${query}`);
      expect(response.status).toBe(200);
      expect(response.body.data.length).toBeGreaterThan(0);
      for (const item of response.body.data) {
        if (query.startsWith('status=')) expect(item.status).toBe(sample.status);
        if (query.startsWith('type=')) expect(item.type).toBe(sample.type);
        if (query.startsWith('lineId=')) expect(item.line.id).toBe(String(sample.lineId));
      }
    }
  });

  test('pagination limits results and gives distinct pages', async () => {
    const first = await authGet(adminToken, '/api/machines?page=1&limit=5');
    const second = await authGet(adminToken, '/api/machines?page=2&limit=5');
    expect(first.body.meta).toMatchObject({ page: 1, limit: 5 });
    expect(first.body.data.length).toBeLessThanOrEqual(5);
    expect(second.body.meta).toMatchObject({ page: 2, limit: 5 });
    expect(first.body.data.map((item) => item.id).some((id) => second.body.data.some((next) => next.id === id))).toBe(false);
  });

  test.each(['status=abc', 'type=abc', 'page=0', 'limit=101'])('validates %s', async (query) => {
    expect((await authGet(adminToken, `/api/machines?${query}`)).status).toBe(400);
  });

  test('scopes managers to their factory and forbids explicit foreign targets', async () => {
    const list = await authGet(managerToken, '/api/machines');
    expect(list.status).toBe(200);
    expect(list.body.data.every((item) => item.factory.id === String(cairo._id))).toBe(true);
    expect((await authGet(managerToken, `/api/machines?factoryId=${giza._id}`)).status).toBe(403);
    expect((await authGet(managerToken, `/api/machines?lineId=${gizaLine._id}`)).status).toBe(403);
  });

  test('machine details include linked line status and factory identity', async () => {
    const response = await authGet(adminToken, `/api/machines/${machine._id}`);
    expect(response.status).toBe(200);
    expect(response.body.data.line).toMatchObject({ id: String(cairoLine._id), status: cairoLine.status });
    expect(response.body.data.factory).toMatchObject({ id: String(cairo._id), name: cairo.name });
  });
});
