const {
  validateEnv,
  validateJwtExpiresIn,
  validateTrustProxy
} = require('../../src/config/env');

describe('environment configuration validation', () => {
  const originalEnv = {
    JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN,
    TRUST_PROXY: process.env.TRUST_PROXY,
    NODE_ENV: process.env.NODE_ENV,
    MONGODB_URI: process.env.MONGODB_URI,
    JWT_SECRET: process.env.JWT_SECRET
  };

  afterEach(() => {
    for (const [key, value] of Object.entries(originalEnv)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  });

  test.each(['1d', '8h', '15m'])('accepts JWT_EXPIRES_IN=%s', (value) => {
    expect(validateJwtExpiresIn(value)).toBe(value);
  });

  test('defaults an unset JWT_EXPIRES_IN to 1d and returns validated settings', () => {
    delete process.env.JWT_EXPIRES_IN;
    process.env.TRUST_PROXY = '2';
    process.env.MONGODB_URI = 'mongodb://localhost/test';
    process.env.JWT_SECRET = 'test-secret';

    expect(validateJwtExpiresIn()).toBe('1d');
    expect(validateEnv()).toMatchObject({ jwtExpiresIn: '1d', trustProxy: 2 });
  });

  test('defaults an empty JWT_EXPIRES_IN to 1d', () => {
    expect(validateJwtExpiresIn('')).toBe('1d');
  });

  test('rejects digit-only JWT_EXPIRES_IN values with the milliseconds warning', () => {
    expect(() => validateJwtExpiresIn('3600')).toThrow(
      'JWT_EXPIRES_IN must include a unit (for example 15m, 1h, 1d). A number without a unit is read as milliseconds.'
    );
  });

  test.each(['30s', '0d', '-1h', 'abc', '1 d'])(
    'rejects invalid JWT_EXPIRES_IN=%s',
    (value) => {
      expect(() => validateJwtExpiresIn(value)).toThrow(
        'JWT_EXPIRES_IN must be'
      );
    }
  );

  test.each(['3600', '86400'])(
    'rejects unitless JWT_EXPIRES_IN=%s with the milliseconds warning',
    (value) => {
      expect(() => validateJwtExpiresIn(value)).toThrow(
        'A number without a unit is read as milliseconds.'
      );
    }
  );

  test.each(['0', '1', '2', '3'])('accepts TRUST_PROXY=%s', (value) => {
    expect(validateTrustProxy(value)).toBe(Number(value));
  });

  test('accepts a zero-padded TRUST_PROXY integer', () => {
    expect(validateTrustProxy('03')).toBe(3);
  });

  test('defaults TRUST_PROXY based on NODE_ENV when unset', () => {
    expect(validateTrustProxy(undefined, 'production')).toBe(1);
    expect(validateTrustProxy(undefined, 'development')).toBe(0);
    expect(validateTrustProxy(undefined, 'test')).toBe(0);
  });

  test.each(['-1', '4', 'abc', '1.5'])('rejects TRUST_PROXY=%s', (value) => {
    expect(() => validateTrustProxy(value, 'development')).toThrow(
      'TRUST_PROXY must be an integer between 0 and 3'
    );
  });
});
