function parseMongoUri(uri, label) {
  if (!uri) throw new Error(`${label} is required`);

  let parsed;
  try {
    parsed = new URL(uri);
  } catch {
    throw new Error(`${label} is not a valid MongoDB URI`);
  }

  if (!['mongodb:', 'mongodb+srv:'].includes(parsed.protocol)) {
    throw new Error(`${label} must use mongodb:// or mongodb+srv://`);
  }

  const database = decodeURIComponent(parsed.pathname.replace(/^\/+/, '').split('/')[0] || '');
  if (!database) throw new Error(`${label} must include a database name`);
  return { database, host: parsed.host };
}

function assertSafeTestDb() {
  const test = parseMongoUri(process.env.TEST_MONGODB_URI, 'TEST_MONGODB_URI');
  if (!/test/i.test(test.database)) {
    throw new Error('TEST_MONGODB_URI database name must contain "test"');
  }

  const mainUri =
    process.env.TEST_MAIN_MONGODB_URI ||
    (process.env.MONGODB_URI !== process.env.TEST_MONGODB_URI
      ? process.env.MONGODB_URI
      : undefined);
  if (mainUri) {
    const main = parseMongoUri(mainUri, 'MONGODB_URI');
    if (main.database === test.database) {
      throw new Error('TEST_MONGODB_URI must use a different database than MONGODB_URI');
    }
  }

  return test;
}

function assertConnectedTestDb(mongoose) {
  const expected = assertSafeTestDb();
  const connectedName = mongoose.connection.name;
  if (
    connectedName !== expected.database ||
    !/test/i.test(connectedName || '')
  ) {
    throw new Error('Connected database does not match the safe test database');
  }
  return expected;
}

module.exports = { assertSafeTestDb, assertConnectedTestDb };
