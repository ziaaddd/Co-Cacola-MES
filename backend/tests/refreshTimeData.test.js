const refreshTimeData = require("../src/utils/refreshTimeData");
const seedData = require("../src/utils/seedData");
const connectDb = require("../src/config/db");
const {
  Factory,
  Line,
  Machine,
  Planning,
  ProductionMetrics,
  Report,
  User,
  mongoose,
  assertConnectedTestDb,
} = require("./helpers");
const { assertSafeTestDb } = require("./helpers/safeTestDb");

function sortedIds(documents) {
  return documents.map(({ _id }) => String(_id)).sort();
}

async function stableIds() {
  return {
    Factory: sortedIds(await Factory.find({}).select("_id").lean()),
    Line: sortedIds(await Line.find({}).select("_id").lean()),
    Machine: sortedIds(await Machine.find({}).select("_id").lean()),
    User: sortedIds(await User.find({}).select("_id").lean()),
  };
}

async function connectTestDb() {
  assertSafeTestDb();
  await connectDb(process.env.TEST_MONGODB_URI);
  assertConnectedTestDb(mongoose);
}

async function comparableMetrics() {
  const documents = await ProductionMetrics.find({})
    .sort({ lineId: 1, timestamp: 1 })
    .lean();
  return documents.map(({ _id, __v, createdAt, updatedAt, ...values }) => values);
}

describe("refreshTimeData", () => {
  beforeAll(connectTestDb);

  afterAll(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
    await refreshTimeData({ now: new Date() });
  });

  it("rebuilds the same deterministic line entries as buildPlant", () => {
    const generated = seedData.buildPlant(
      seedData.makeTimeContext(new Date("2026-12-17T12:00:00.000Z")),
    );
    const rebuilt = seedData.buildEntriesFromExisting(
      generated.factories,
      generated.lineEntries.map(({ doc }) => doc),
    );

    expect(rebuilt).toEqual(generated.lineEntries);
  });

  it("refreshes only time data, deterministically, using existing ids", async () => {
    const now = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000);
    const idsBefore = await stableIds();
    const passwordHashesBefore = (await User.find({})
      .select("+password")
      .lean())
      .map(({ _id, password }) => [String(_id), password])
      .sort(([left], [right]) => left.localeCompare(right));

    await mongoose.disconnect();
    await refreshTimeData({ now });
    await connectTestDb();

    expect(await stableIds()).toEqual(idsBefore);
    const passwordHashesAfter = (await User.find({})
      .select("+password")
      .lean())
      .map(({ _id, password }) => [String(_id), password])
      .sort(([left], [right]) => left.localeCompare(right));
    expect(passwordHashesAfter).toEqual(passwordHashesBefore);

    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);
    const expectedOldest = new Date(startOfToday);
    expectedOldest.setDate(expectedOldest.getDate() - 7);
    const [oldestMetric, newestMetric] = await Promise.all([
      ProductionMetrics.findOne({}).sort({ timestamp: 1 }).select("timestamp").lean(),
      ProductionMetrics.findOne({}).sort({ timestamp: -1 }).select("timestamp").lean(),
    ]);
    expect(oldestMetric.timestamp.getTime()).toBe(expectedOldest.getTime());
    expect(newestMetric.timestamp.getTime()).toBeGreaterThanOrEqual(
      now.getTime() - 60 * 60 * 1000,
    );
    expect(newestMetric.timestamp.getTime()).toBeLessThanOrEqual(now.getTime());

    const lines = await Line.find({}).select("_id").lean();
    const activePlans = await Planning.find({
      status: "in_progress",
      startTime: { $lte: now },
      endTime: { $gt: now },
    })
      .select("lineId")
      .lean();
    expect(new Set(activePlans.map(({ lineId }) => String(lineId)))).toEqual(
      new Set(lines.map(({ _id }) => String(_id))),
    );

    const factories = await Factory.find({}).lean();
    const yesterday = new Date(startOfToday);
    yesterday.setDate(yesterday.getDate() - 1);
    const weekStart = new Date(startOfToday);
    weekStart.setDate(weekStart.getDate() - 7);
    const expectedReportPeriods = [
      {
        type: "daily_summary",
        start: yesterday,
        end: startOfToday,
      },
      {
        type: "downtime_report",
        start: yesterday,
        end: startOfToday,
      },
      {
        type: "oee_analysis",
        start: weekStart,
        end: startOfToday,
      },
      {
        type: "sustainability",
        start: weekStart,
        end: startOfToday,
      },
    ];
    for (const factory of factories) {
      const reports = await Report.find({ factoryId: factory._id }).lean();
      expect(reports).toHaveLength(4);
      for (const expected of expectedReportPeriods) {
        expect(
          reports.some(
            ({ type, period }) =>
              type === expected.type &&
              period.start.getTime() === expected.start.getTime() &&
              period.end.getTime() === expected.end.getTime(),
          ),
        ).toBe(true);
      }
    }

    const giza = factories.find(({ code }) => code === "GIZ-01");
    const stoppedLine = await Line.findOne({
      factoryId: giza._id,
      status: "stopped",
    }).lean();
    expect(stoppedLine).not.toBeNull();
    const recentStoppedMetrics = await ProductionMetrics.find({
      lineId: stoppedLine._id,
    })
      .sort({ timestamp: -1 })
      .limit(3)
      .lean();
    expect(recentStoppedMetrics).toHaveLength(3);
    for (const metric of recentStoppedMetrics) {
      expect(metric.productionVolume.bottles).toBe(0);
      expect(metric.uptimeMinutes).toBe(0);
      expect(metric.power.powerFactor).toBe(0);
      expect(metric.statusTimeline.length).toBeGreaterThan(0);
      expect(metric.statusTimeline.every(({ status }) => status === "faulty")).toBe(
        true,
      );
    }

    const firstMetrics = await comparableMetrics();
    await mongoose.disconnect();
    await refreshTimeData({ now });
    await connectTestDb();
    expect(await comparableMetrics()).toEqual(firstMetrics);
    expect(await stableIds()).toEqual(idsBefore);
    const passwordHashesAfterSecondRefresh = (await User.find({})
      .select("+password")
      .lean())
      .map(({ _id, password }) => [String(_id), password])
      .sort(([left], [right]) => left.localeCompare(right));
    expect(passwordHashesAfterSecondRefresh).toEqual(passwordHashesBefore);

    const gizaLineAfterSecondRefresh = await Line.findOne({
      factoryId: giza._id,
      lineCode: stoppedLine.lineCode,
    }).lean();
    expect(gizaLineAfterSecondRefresh.status).toBe("stopped");
  });
});
