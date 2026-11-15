const {
  useTestDb,
  loginAs,
  authGet,
  Report,
  factoryByCode
} = require('./helpers');

useTestDb();

describe('Reports list', () => {
  let adminToken;
  let managerToken;
  let cairo;
  let giza;

  beforeAll(async () => {
    [adminToken, managerToken] = await Promise.all([
      loginAs('admin@cocacola.com'),
      loginAs('manager@cocacola.com')
    ]);
    cairo = await factoryByCode('CAI-01');
    giza = await factoryByCode('GIZ-01');
  });

  test('pagination metadata and sorted pages cover all reports exactly once', async () => {
    const first = await authGet(adminToken, '/api/reports?page=1&limit=5');
    expect(first.status).toBe(200);
    const total = await Report.countDocuments();
    expect(first.body.meta).toMatchObject({
      page: 1,
      limit: 5,
      total,
      totalPages: Math.ceil(total / 5)
    });
    expect(first.body.data.length).toBeLessThanOrEqual(5);

    const ids = [];
    for (let page = 1; page <= first.body.meta.totalPages; page += 1) {
      const response = await authGet(adminToken, `/api/reports?page=${page}&limit=5`);
      ids.push(...response.body.data.map((report) => report.id));
    }
    expect(ids).toHaveLength(total);
    expect(new Set(ids).size).toBe(total);
  });

  test('filters by report type and validates query parameters', async () => {
    for (const query of ['page=0', 'limit=500', 'type=invalid', 'factoryId=invalid']) {
      expect((await authGet(adminToken, `/api/reports?${query}`)).status).toBe(400);
    }
    for (const type of Report.schema.path('type').enumValues) {
      const response = await authGet(adminToken, `/api/reports?type=${type}`);
      expect(response.status).toBe(200);
      expect(response.body.data.every((report) => report.type === type)).toBe(true);
    }
  });

  test('returns normalized related documents and scopes manager reports', async () => {
    const adminList = await authGet(adminToken, '/api/reports');
    for (const item of adminList.body.data) {
      expect(item).toMatchObject({
        id: expect.any(String),
        factory: { id: expect.any(String), name: expect.any(String) },
        generatedBy: { id: expect.any(String), name: expect.any(String) }
      });
      expect(item).not.toHaveProperty('_id');
    }

    const managerList = await authGet(managerToken, '/api/reports');
    const cairoCount = await Report.countDocuments({ factoryId: cairo._id });
    expect(managerList.status).toBe(200);
    expect(managerList.body.meta.total).toBe(cairoCount);
    expect(managerList.body.data.every((item) => item.factory.id === String(cairo._id))).toBe(true);
    expect((await authGet(managerToken, `/api/reports?factoryId=${giza._id}`)).status).toBe(403);
  });
});
