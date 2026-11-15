const {
  useTestDb,
  loginAs,
  authGet,
  factoryByCode,
  lineByCode,
  machineOfFactory,
  reportOfFactory
} = require('./helpers');
const { getPeriod } = require('../src/utils/period');

useTestDb();
const period = getPeriod('last_week');

describe('Factory-scoped access', () => {
  let adminToken;
  let managerToken;
  let cairo;
  let giza;
  let cairoLine;
  let cairoMachine;
  let gizaMachine;
  let gizaLine;
  let gizaReport;

  beforeAll(async () => {
    [adminToken, managerToken] = await Promise.all([
      loginAs('admin@cocacola.com'),
      loginAs('manager@cocacola.com')
    ]);
    cairo = await factoryByCode('CAI-01');
    giza = await factoryByCode('GIZ-01');
    cairoLine = await lineByCode(cairo, 'L1');
    gizaLine = await lineByCode(giza, 'L1');
    cairoMachine = await machineOfFactory(cairo);
    gizaMachine = await machineOfFactory(giza);
    gizaReport = await reportOfFactory(giza);
  });

  test('Cairo manager reads assigned factory, its lines, timeline, line, and machine', async () => {
    expect((await authGet(managerToken, `/api/factories/${cairo._id}?period=last_week`)).status).toBe(200);
    expect((await authGet(managerToken, `/api/factories/${cairo._id}/lines`)).status).toBe(200);
    expect((await authGet(managerToken, `/api/factories/${cairo._id}/timeline?period=last_week`)).status).toBe(200);
    expect((await authGet(managerToken, `/api/lines/${cairoLine._id}?period=last_week`)).status).toBe(200);
    expect((await authGet(managerToken, `/api/machines/${cairoMachine._id}`)).status).toBe(200);
  });

  test('Cairo manager cannot access another factory, its line, machine, or reports', async () => {
    const calls = [
      `/api/factories/${giza._id}?period=last_week`,
      `/api/factories/${giza._id}/timeline?period=last_week`,
      `/api/lines/${gizaLine._id}?period=last_week`,
      `/api/lines/${gizaLine._id}/planning`,
      `/api/machines/${gizaMachine._id}`,
      `/api/reports?factoryId=${giza._id}`
    ];
    for (const url of calls) expect((await authGet(managerToken, url)).status).toBe(403);
    expect(gizaReport.factoryId.toString()).toBe(String(giza._id));
    expect(period.name).toBe('last_week');
  });

  test('factory overview is scoped for managers and complete for admins', async () => {
    const manager = await authGet(managerToken, '/api/factories?period=last_week');
    expect(manager.status).toBe(200);
    expect(manager.body.data.map((item) => item.code)).toEqual(['CAI-01']);

    const admin = await authGet(adminToken, '/api/factories?period=last_week');
    expect(admin.status).toBe(200);
    expect(admin.body.data).toHaveLength(4);
  });

  test('rejects invalid and missing factory identifiers with 400 and 404', async () => {
    expect((await authGet(adminToken, '/api/factories/not-an-id?period=last_week')).status).toBe(400);
    expect((await authGet(adminToken, '/api/factories/aaaaaaaaaaaaaaaaaaaaaaaa?period=last_week')).status).toBe(404);
  });

  test('unknown API routes require a token, then return the standard 404 response', async () => {
    const { request, app } = require('./helpers');
    expect((await request(app).get('/api/nothing')).status).toBe(401);
    const response = await authGet(adminToken, '/api/nothing');
    expect(response.status).toBe(404);
    expect(response.body).toMatchObject({ success: false, message: expect.any(String) });
  });
});
