const { useTestDb, loginAs, authGet } = require('./helpers');

useTestDb();

describe('Period API filters', () => {
  let token;
  beforeAll(async () => { token = await loginAs('admin@cocacola.com'); });

  test.each(['today', 'yesterday', 'last_week'])('accepts period=%s', async (period) => {
    const response = await authGet(token, `/api/factories?period=${period}`);
    expect(response.status).toBe(200);
    expect(response.body.meta.period).toBe(period);
  });

  test('rejects unknown period values', async () => {
    expect((await authGet(token, '/api/factories?period=abc')).status).toBe(400);
  });

  test('defaults to today when period is omitted', async () => {
    const [defaultResponse, todayResponse] = await Promise.all([
      authGet(token, '/api/factories'),
      authGet(token, '/api/factories?period=today')
    ]);
    expect(defaultResponse.status).toBe(200);
    expect(defaultResponse.body.meta.period).toBe(todayResponse.body.meta.period);
  });
});
