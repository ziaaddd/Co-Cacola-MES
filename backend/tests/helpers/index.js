const mongoose = require('mongoose');
const request = require('supertest');
const app = require('../../src/app');
const connectDb = require('../../src/config/db');
const { assertSafeTestDb, assertConnectedTestDb } = require('./safeTestDb');
const Factory = require('../../src/models/Factory');
const Line = require('../../src/models/Line');
const Machine = require('../../src/models/Machine');
const Report = require('../../src/models/Report');
const User = require('../../src/models/User');
const ProductionMetrics = require('../../src/models/ProductionMetrics');
const Planning = require('../../src/models/Planning');

const tokenCache = new Map();

function useTestDb() {
  beforeAll(async () => {
    assertSafeTestDb();
    await connectDb(process.env.TEST_MONGODB_URI);
    assertConnectedTestDb(mongoose);
  });
  afterAll(async () => {
    if (mongoose.connection.readyState) await mongoose.disconnect();
  });
}

async function loginAs(email, password = 'Test@1234') {
  if (!tokenCache.has(email)) {
    const response = await request(app).post('/api/auth/login').send({ email, password });
    expect(response.status).toBe(200);
    tokenCache.set(email, response.body.data.token);
  }
  return tokenCache.get(email);
}

const authGet = (token, url) => request(app).get(url).set('Authorization', `Bearer ${token}`);
const authPost = (token, url, body) => request(app).post(url).set('Authorization', `Bearer ${token}`).send(body);
const authPatch = (token, url, body) => request(app).patch(url).set('Authorization', `Bearer ${token}`).send(body);
const authDelete = (token, url, body) => {
  const call = request(app).delete(url).set('Authorization', `Bearer ${token}`);
  return body === undefined ? call : call.send(body);
};

async function factoryByCode(code) {
  const factory = await Factory.findOne({ code }).lean();
  if (!factory) throw new Error(`Seeded factory ${code} not found`);
  return factory;
}

async function lineByCode(factory, lineCode) {
  const line = await Line.findOne({ factoryId: factory._id, lineCode }).lean();
  if (!line) throw new Error(`Seeded line ${lineCode} not found`);
  return line;
}

async function machineOfFactory(factory) {
  const line = await Line.findOne({ factoryId: factory._id }).sort({ lineCode: 1 }).lean();
  const machine = line && await Machine.findOne({ lineId: line._id }).lean();
  if (!machine) throw new Error('Seeded machine not found for factory');
  return machine;
}

async function reportOfFactory(factory) {
  const report = await Report.findOne({ factoryId: factory._id }).lean();
  if (!report) throw new Error('Seeded report not found for factory');
  return report;
}

async function createThrowawayUser(adminToken, overrides = {}) {
  const suffix = Math.random().toString(36).slice(2, 10);
  const email = `test.${Date.now()}.${suffix}@cocacola.com`;
  const user = {
    name: 'Temporary Test User',
    email,
    password: 'Test@1234',
    role: 'line_supervisor',
    assignedFactory: (await factoryByCode('CAI-01'))._id.toString(),
    ...overrides
  };
  const response = await authPost(adminToken, '/api/auth/register', user);
  expect(response.status).toBe(201);
  return { ...response.body.data.user, email };
}

async function deleteThrowawayUser(adminToken, id) {
  if (!id) return;
  const response = await authDelete(adminToken, `/api/users/${id}`);
  if (![200, 404].includes(response.status)) {
    throw new Error(`Could not clean up throwaway user: HTTP ${response.status}`);
  }
}

async function cleanupThrowawayUsers() {
  assertConnectedTestDb(mongoose);
  await User.deleteMany({ email: /^test\.\d+\.[a-z0-9]+@cocacola\.com$/ });
}

function expectNoPrivateFields(value) {
  if (Array.isArray(value)) return value.forEach(expectNoPrivateFields);
  if (!value || typeof value !== 'object') return;
  expect(value).not.toHaveProperty('_id');
  expect(value).not.toHaveProperty('__v');
  expect(value).not.toHaveProperty('password');
  Object.values(value).forEach(expectNoPrivateFields);
}

module.exports = {
  app,
  mongoose,
  request,
  Factory,
  Line,
  Machine,
  Report,
  User,
  ProductionMetrics,
  Planning,
  useTestDb,
  loginAs,
  authGet,
  authPost,
  authPatch,
  authDelete,
  factoryByCode,
  lineByCode,
  machineOfFactory,
  reportOfFactory,
  createThrowawayUser,
  deleteThrowawayUser,
  cleanupThrowawayUsers,
  expectNoPrivateFields,
  assertConnectedTestDb
};
