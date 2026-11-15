const {
  useTestDb,
  loginAs,
  authGet,
  request,
  app,
  factoryByCode,
  lineByCode,
  machineOfFactory,
  expectNoPrivateFields
} = require('./helpers');

useTestDb();

describe('Response id and private field shapes', () => {
  test('login, planning, reports, factories, machines and users never expose private keys', async () => {
    const login = await request(app).post('/api/auth/login')
      .send({ email: 'admin@cocacola.com', password: 'Test@1234' });
    expect(login.status).toBe(200);
    expectNoPrivateFields(login.body);
    const token = login.body.data.token;

    const factory = await factoryByCode('CAI-01');
    const line = await lineByCode(factory, 'L1');
    const machine = await machineOfFactory(factory);
    const responses = await Promise.all([
      authGet(token, `/api/lines/${line._id}/planning`),
      authGet(token, '/api/reports'),
      authGet(token, '/api/factories?period=last_week'),
      authGet(token, `/api/factories/${factory._id}?period=last_week`),
      authGet(token, `/api/machines/${machine._id}`),
      authGet(token, '/api/users')
    ]);

    for (const response of responses) {
      expect(response.status).toBe(200);
      expectNoPrivateFields(response.body);
    }
  });
});
