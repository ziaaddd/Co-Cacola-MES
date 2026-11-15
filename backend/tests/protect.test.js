const {
  useTestDb,
  loginAs,
  authGet,
  authPatch,
  authDelete,
  createThrowawayUser,
  cleanupThrowawayUsers,
  factoryByCode
} = require('./helpers');

useTestDb();

describe('Database-backed protect middleware', () => {
  let adminToken;
  let cairo;
  let giza;

  beforeAll(async () => {
    adminToken = await loginAs('admin@cocacola.com');
    cairo = await factoryByCode('CAI-01');
    giza = await factoryByCode('GIZ-01');
  });

  afterAll(async () => {
    await cleanupThrowawayUsers();
  });

  test('rejects an old token after its user is deleted', async () => {
    const user = await createThrowawayUser(adminToken);
    const token = await loginAs(user.email);

    await authDelete(adminToken, `/api/users/${user.id}`).expect(200);
    expect((await authGet(token, '/api/auth/me')).status).toBe(401);
    expect((await authGet(token, '/api/factories?period=last_week')).status).toBe(401);
  });

  test('uses changed role and factory assignments from the database for old tokens', async () => {
    const user = await createThrowawayUser(adminToken, {
      role: 'plant_manager',
      assignedFactory: String(cairo._id)
    });
    const oldToken = await loginAs(user.email);

    const update = await authPatch(adminToken, `/api/users/${user.id}`, {
      role: 'line_supervisor',
      assignedFactory: String(giza._id)
    });
    expect(update.status).toBe(200);
    expect((await authGet(oldToken, `/api/factories/${cairo._id}?period=last_week`)).status).toBe(403);
    expect((await authGet(oldToken, `/api/factories/${giza._id}?period=last_week`)).status).toBe(200);
    await authDelete(adminToken, `/api/users/${user.id}`).expect(200);
  });

  test('health is public and exposes only status and database fields', async () => {
    const response = await require('./helpers').request(require('./helpers').app).get('/api/health');
    expect([200, 503]).toContain(response.status);
    expect(Object.keys(response.body).sort()).toEqual(['data', 'success']);
    expect(Object.keys(response.body.data).sort()).toEqual(['database', 'status']);
  });
});
