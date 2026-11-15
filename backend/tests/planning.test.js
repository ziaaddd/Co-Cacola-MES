const {
  useTestDb,
  loginAs,
  authGet,
  Planning,
  factoryByCode,
  lineByCode
} = require('./helpers');

useTestDb();

describe('Line planning', () => {
  let token;
  let line;
  beforeAll(async () => {
    token = await loginAs('admin@cocacola.com');
    line = await lineByCode(await factoryByCode('CAI-01'), 'L1');
  });

  test('returns only planned work in chronological order with safe ids and progress', async () => {
    const response = await authGet(token, `/api/lines/${line._id}/planning`);
    expect(response.status).toBe(200);
    const expectedCount = await Planning.countDocuments({
      lineId: line._id,
      status: { $in: ['in_progress', 'planned'] }
    });
    expect(response.body.data).toHaveLength(expectedCount);

    for (const [index, plan] of response.body.data.entries()) {
      expect(['in_progress', 'planned']).toContain(plan.status);
      expect(plan.id).toEqual(expect.any(String));
      expect(plan.lineId).toBe(String(line._id));
      expect(plan).not.toHaveProperty('_id');
      expect(plan).not.toHaveProperty('__v');
      expect(plan.progress).toBeGreaterThanOrEqual(0);
      expect(plan.progress).toBeLessThanOrEqual(100);
      if (index > 0) {
        expect(new Date(plan.startTime).getTime())
          .toBeGreaterThanOrEqual(new Date(response.body.data[index - 1].startTime).getTime());
      }
    }
  });
});
