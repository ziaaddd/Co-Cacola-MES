const { useTestDb, ProductionMetrics, Line } = require('./helpers');

useTestDb();

describe('Seeded production data integrity', () => {
  test('completed hourly metrics, timelines, and loss minutes are internally consistent', async () => {
    const lines = await Line.find().select('_id').lean();
    expect(lines.length).toBeGreaterThan(0);

    for (const line of lines) {
      const records = await ProductionMetrics.find({ lineId: line._id }).sort({ timestamp: 1 }).lean();
      const latestTimestamp = records[records.length - 1].timestamp.getTime();
      const completed = records.filter((record) => record.timestamp.getTime() < latestTimestamp);
      expect(completed.length).toBeGreaterThan(0);

      for (const record of completed) {
        const { overall, availability, performance, quality } = record.oee;
        expect(Math.abs(overall - (availability * performance * quality) / 10000)).toBeLessThanOrEqual(0.05);
        const events = record.statusTimeline;
        expect(events[0].startedAt.getTime()).toBe(record.timestamp.getTime());
        for (let index = 1; index < events.length; index += 1) {
          expect(events[index].startedAt.getTime()).toBe(events[index - 1].endedAt.getTime());
        }
        expect(events[events.length - 1].endedAt.getTime()).toBe(record.timestamp.getTime() + 60 * 60 * 1000);

        const losses = ['breakdown', 'cleansing', 'changeover', 'idle', 'minorStops', 'speedLoss', 'qualityLoss']
          .reduce((total, category) => total + (record.lossTree[category] || 0), 0);
        const productive = 60 * overall / 100;
        expect(Math.abs(losses + productive - 60)).toBeLessThanOrEqual(0.1);
      }

      const latest = records[records.length - 1];
      const unended = latest.statusTimeline.filter((event) => event.endedAt === null);
      expect(unended.length).toBeLessThanOrEqual(1);
      if (unended.length) expect(latest.statusTimeline.at(-1)).toBe(unended[0]);
    }
  });
});
