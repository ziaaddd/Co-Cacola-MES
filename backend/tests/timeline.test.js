const { useTestDb, loginAs, authGet, factoryByCode, lineByCode } = require('./helpers');
const { ProductionMetrics } = require('./helpers');

useTestDb();

describe('Status timelines', () => {
  let token;
  let cairo;
  let line;
  const statuses = ProductionMetrics.schema.path('statusTimeline').schema.path('status').enumValues;

  beforeAll(async () => {
    token = await loginAs('admin@cocacola.com');
    cairo = await factoryByCode('CAI-01');
    line = await lineByCode(cairo, 'L1');
  });

  function assertMergedSorted(events) {
    const starts = events.map((event) => new Date(event.startedAt).getTime());
    expect(starts).toEqual([...starts].sort((a, b) => a - b));
    for (let index = 0; index < events.length; index += 1) {
      expect(statuses).toContain(events[index].status);
      if (index > 0) {
        expect(new Date(events[index].startedAt).getTime())
          .toBeGreaterThanOrEqual(new Date(events[index - 1].endedAt).getTime());
        expect(events[index].status).not.toBe(events[index - 1].status);
      }
    }
  }

  test('line timeline is ordered, non-overlapping, and merged', async () => {
    const response = await authGet(token, `/api/lines/${line._id}/timeline?period=yesterday`);
    expect(response.status).toBe(200);
    assertMergedSorted(response.body.data.statusTimeline);
  });

  test('factory timeline provides ordered merged events for each line', async () => {
    const response = await authGet(token, `/api/factories/${cairo._id}/timeline?period=yesterday`);
    expect(response.status).toBe(200);
    for (const lineTimeline of response.body.data) {
      assertMergedSorted(lineTimeline.statusTimeline);
    }
  });
});
