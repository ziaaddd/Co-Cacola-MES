require('dotenv').config();
const mongoose = require('mongoose');
const connectDb = require('../src/config/db');
const Factory = require('../src/models/Factory');
const Line = require('../src/models/Line');
const Machine = require('../src/models/Machine');
const Planning = require('../src/models/Planning');
const ProductionMetrics = require('../src/models/ProductionMetrics');
const Report = require('../src/models/Report');
const User = require('../src/models/User');

const models = [Factory, Line, Machine, Planning, ProductionMetrics, Report, User];
const args = new Set(process.argv.slice(2));
const applyChanges = args.has('--apply');
const forceProduction = args.has('--force');

async function listIndexNames(Model) {
  try {
    const indexes = await Model.listIndexes();
    return indexes.map((index) => index.name).sort();
  } catch (error) {
    if (error.code === 26 || error.codeName === 'NamespaceNotFound') return [];
    throw error;
  }
}

async function syncIndexes() {
  if (process.env.NODE_ENV === 'production' && !forceProduction) {
    throw new Error('Refusing to sync indexes in production without --force');
  }

  await connectDb(process.env.MONGODB_URI, { autoIndex: false });
  console.info(`Database: ${mongoose.connection.name}`);
  console.info(applyChanges ? 'Mode: APPLY' : 'Mode: DRY RUN (no changes will be made)');

  const indexesBefore = new Map();
  if (!applyChanges) {
    for (const Model of models) {
      indexesBefore.set(Model, await listIndexNames(Model));
    }
  }

  for (const Model of models) {
    const diff = await Model.diffIndexes();
    const action = applyChanges ? 'Will' : 'Would';
    console.info(`${Model.modelName}:`);
    console.info(`  ${action} drop: ${JSON.stringify(diff.toDrop)}`);
    console.info(`  ${action} create: ${JSON.stringify(diff.toCreate)}`);

    if (applyChanges) {
      const indexesBeforeApply = await listIndexNames(Model);
      console.info(`  Indexes before: ${JSON.stringify(indexesBeforeApply)}`);
      const dropped = await Model.syncIndexes();
      console.info(`  Applied; dropped indexes: ${JSON.stringify(dropped)}`);
      const indexesAfterApply = await listIndexNames(Model);
      console.info(`  Indexes after: ${JSON.stringify(indexesAfterApply)}`);
    }
  }

  if (!applyChanges) {
    const changedIndexes = [];
    for (const Model of models) {
      const before = indexesBefore.get(Model);
      const after = await listIndexNames(Model);
      if (JSON.stringify(before) !== JSON.stringify(after)) {
        changedIndexes.push({ modelName: Model.modelName, before, after });
      }
    }

    if (changedIndexes.length === 0) {
      console.info('Dry run verified: no index was created or dropped');
    } else {
      console.error('Dry run verification failed: index names changed:');
      for (const { modelName, before, after } of changedIndexes) {
        console.error(
          `  ${modelName}: before ${JSON.stringify(before)}, after ${JSON.stringify(after)}`
        );
      }
      process.exitCode = 1;
    }
  }
}

syncIndexes()
  .catch((error) => {
    console.error(`Index synchronization failed: ${error.message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    try {
      await mongoose.disconnect();
    } catch (error) {
      console.error(`Failed to disconnect from MongoDB: ${error.message}`);
      process.exitCode = 1;
    }
  });
