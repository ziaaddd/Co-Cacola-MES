process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'mes-automated-tests-jwt-secret-40-characters';
process.env.JWT_EXPIRES_IN = '1h';

const path = require('node:path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env') });

process.env.TEST_MAIN_MONGODB_URI ||= process.env.MONGODB_URI;
const { assertSafeTestDb } = require('../helpers/safeTestDb');
process.env.MONGODB_URI = process.env.TEST_MONGODB_URI;
assertSafeTestDb();
