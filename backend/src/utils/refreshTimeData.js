"use strict";

const mongoose = require("mongoose");
const connectDb = require("../config/db");
const User = require("../models/User");
const Factory = require("../models/Factory");
const Line = require("../models/Line");
const Machine = require("../models/Machine");
const Planning = require("../models/Planning");
const ProductionMetrics = require("../models/ProductionMetrics");
const Report = require("../models/Report");
const seedData = require("./seedData");

const BATCH_SIZE = 500;
const STABLE_MODELS = { Factory, Line, Machine, User };
const ALL_MODELS = {
  Factory,
  Line,
  Machine,
  User,
  ProductionMetrics,
  Planning,
  Report,
};

function errorMessage(error) {
  const message = error instanceof Error ? error.message : String(error);
  const uri = process.env.MONGODB_URI;
  return uri ? message.replaceAll(uri, "[redacted MongoDB URI]") : message;
}

async function insertInBatches(Model, documents) {
  for (let offset = 0; offset < documents.length; offset += BATCH_SIZE) {
    await Model.insertMany(documents.slice(offset, offset + BATCH_SIZE));
  }
}

async function captureIds() {
  const ids = {};
  for (const [name, Model] of Object.entries(STABLE_MODELS)) {
    ids[name] = (await Model.find({}).select("_id").lean())
      .map(({ _id }) => String(_id))
      .sort();
  }
  return ids;
}

function assertRequiredUsers(factories, users) {
  if (!users.some((user) => user.role === "admin")) {
    throw new Error("The database has no admin user; run npm run seed.");
  }

  for (const factory of factories) {
    const hasManager = users.some(
      (user) =>
        user.role === "plant_manager" &&
        String(user.assignedFactory) === String(factory._id),
    );
    if (!hasManager) {
      throw new Error(
        `No plant manager exists for ${factory.code}; run npm run seed.`,
      );
    }
  }
}

function haveSameIds(before, after) {
  return Object.keys(STABLE_MODELS).every(
    (name) => JSON.stringify(before[name]) === JSON.stringify(after[name]),
  );
}

async function refreshTimeData({ now = new Date(), force = false } = {}) {
  let failure;
  let result;

  try {
    if (process.env.NODE_ENV === "production" && !force) {
      throw new Error(
        "Refusing to refresh data while NODE_ENV=production. Re-run with --force if you are sure.",
      );
    }

    await connectDb();
    console.log(
      `[seed:refresh] Connected to database "${mongoose.connection.name}" on ${mongoose.connection.host}`,
    );

    const [factories, lines, users] = await Promise.all([
      Factory.find({}).lean(),
      Line.find({}).lean(),
      User.find({}).lean(),
    ]);
    const lineEntries = seedData.buildEntriesFromExisting(factories, lines);
    assertRequiredUsers(factories, users);

    const ctx = seedData.makeTimeContext(now);
    const metrics = seedData.buildMetrics(lineEntries, ctx);
    const planning = seedData.buildPlanning(lineEntries, ctx);
    const reports = seedData.buildReports(factories, lineEntries, users, ctx);
    const before = {};
    for (const [name, Model] of Object.entries(ALL_MODELS)) {
      before[name] = await Model.countDocuments();
    }
    const idsBefore = await captureIds();

    await ProductionMetrics.deleteMany({});
    await Planning.deleteMany({});
    await Report.deleteMany({});

    await insertInBatches(ProductionMetrics, metrics);
    await insertInBatches(Planning, planning);
    await insertInBatches(Report, reports);

    const after = {};
    for (const [name, Model] of Object.entries(ALL_MODELS)) {
      after[name] = await Model.countDocuments();
    }
    const idsPreserved = haveSameIds(idsBefore, await captureIds());
    if (!idsPreserved) {
      throw new Error("Factory, Line, Machine or User ids changed during refresh.");
    }

    const newestMetric = await ProductionMetrics.findOne({})
      .sort({ timestamp: -1 })
      .select("timestamp")
      .lean();
    const summary = Object.keys(ALL_MODELS).map((collection) => ({
      collection,
      before: before[collection],
      after: after[collection],
    }));
    console.log("\n===== Time data refresh summary =====");
    console.table(summary);
    console.log(
      `Newest ProductionMetrics timestamp: ${newestMetric?.timestamp?.toISOString() ?? "none"}`,
    );
    console.log(`ids preserved: ${idsPreserved ? "yes" : "no"}`);

    result = { before, after, newestTimestamp: newestMetric?.timestamp ?? null };
  } catch (error) {
    failure = error;
  } finally {
    try {
      await mongoose.disconnect();
    } catch (error) {
      if (failure) {
        console.error(
          `[seed:refresh] Disconnect failed: ${errorMessage(error)}`,
        );
      } else {
        failure = new Error(
          `Disconnect failed: ${errorMessage(error)}`,
          { cause: error },
        );
      }
    }
  }

  if (failure) {
    throw new Error(`[seed:refresh] ${errorMessage(failure)}`, {
      cause: failure,
    });
  }
  return result;
}

if (require.main === module) {
  refreshTimeData({ force: process.argv.includes("--force") }).catch((error) => {
    console.error(errorMessage(error));
    process.exitCode = 1;
  });
}

module.exports = refreshTimeData;
