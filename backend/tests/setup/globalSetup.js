const path = require('node:path');
const dotenv = require('dotenv');

module.exports = async function globalSetup() {
  process.env.NODE_ENV = 'test';
  process.env.JWT_SECRET = 'mes-automated-tests-jwt-secret-40-characters';
  process.env.JWT_EXPIRES_IN = '1h';
  dotenv.config({ path: path.resolve(__dirname, '../../.env') });

  process.env.TEST_MAIN_MONGODB_URI = process.env.MONGODB_URI;
  const { assertSafeTestDb, assertConnectedTestDb } = require('../helpers/safeTestDb');
  const safeDatabase = assertSafeTestDb();
  process.env.MONGODB_URI = process.env.TEST_MONGODB_URI;

  const mongoose = require('mongoose');
  const connectDb = require('../../src/config/db');
  const Factory = require('../../src/models/Factory');
  const Line = require('../../src/models/Line');
  const Machine = require('../../src/models/Machine');
  const User = require('../../src/models/User');
  const ProductionMetrics = require('../../src/models/ProductionMetrics');
  const Planning = require('../../src/models/Planning');
  const Report = require('../../src/models/Report');
  const models = [Factory, Line, Machine, User, ProductionMetrics, Planning, Report];

  try {
    await connectDb(process.env.TEST_MONGODB_URI);
    const database = assertConnectedTestDb(mongoose);
    console.info(`Test database: ${database.database} on ${database.host}`);
    for (const Model of models) await Model.init();

    for (const Model of models) {
      assertConnectedTestDb(mongoose);
      await Model.deleteMany({});
    }

    const seed = require('../../src/utils/seedData');
    const context = seed.makeTimeContext(new Date());
    const { factories, lineEntries, machines } = seed.buildPlant(context);
    const lines = lineEntries.map(({ doc }) => doc);

    async function insertInBatches(Model, documents) {
      for (let offset = 0; offset < documents.length; offset += 500) {
        await Model.insertMany(documents.slice(offset, offset + 500));
      }
    }

    await insertInBatches(Factory, factories);
    await insertInBatches(Line, lines);
    await insertInBatches(Machine, machines);

    const users = await User.create(seed.buildUsers(factories));
    await insertInBatches(ProductionMetrics, seed.buildMetrics(lineEntries, context));
    await insertInBatches(Planning, seed.buildPlanning(lineEntries, context));
    await insertInBatches(Report, seed.buildReports(factories, lineEntries, users, context));

    const counts = {};
    for (const Model of models) counts[Model.modelName] = await Model.countDocuments();
    console.info(`Seeded test database ${database.database} on ${database.host}: ${JSON.stringify(counts)}`);
  } finally {
    await mongoose.disconnect();
  }
};
