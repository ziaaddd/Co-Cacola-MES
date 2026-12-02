const express = require('express');
const request = require('supertest');
const { createLoginRateLimiter } = require('../src/middlewares/loginRateLimit');

function createApp(keyType = 'account', limiterOptions = { skipInTest: false }) {
  const app = express();
  app.use(express.json());
  app.post(
    '/login',
    createLoginRateLimiter({
      limit: 2,
      windowMs: 60000,
      keyType,
      ...limiterOptions
    }),
    (req, res) => {
      if (req.body.password === 'good') return res.sendStatus(200);
      return res.sendStatus(401);
    }
  );
  return app;
}

describe('login rate limiter', () => {
  test('allows two failed attempts, then returns the expected 429 response', async () => {
    const app = createApp();

    for (let attempt = 0; attempt < 2; attempt += 1) {
      expect(
        (await request(app).post('/login').send({ email: 'user@example.com', password: 'bad' }))
          .status
      ).toBe(401);
    }

    const blocked = await request(app)
      .post('/login')
      .send({ email: 'user@example.com', password: 'bad' });
    expect(blocked.status).toBe(429);
    expect(blocked.body).toEqual({
      success: false,
      message: 'Too many login attempts, try again later',
      retryAfterSeconds: expect.any(Number)
    });
    expect(blocked.body.retryAfterSeconds).toBeGreaterThanOrEqual(1);
    expect(blocked.body.retryAfterSeconds).toBeLessThanOrEqual(60);
  });

  test('does not block a different email from the same IP', async () => {
    const app = createApp();

    for (let attempt = 0; attempt < 2; attempt += 1) {
      await request(app).post('/login').send({ email: 'first@example.com', password: 'bad' });
    }

    const response = await request(app)
      .post('/login')
      .send({ email: 'second@example.com', password: 'bad' });
    expect(response.status).toBe(401);
  });

  test('does not count successful logins', async () => {
    const app = createApp();

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const response = await request(app)
        .post('/login')
        .send({ email: 'success@example.com', password: 'good' });
      expect(response.status).toBe(200);
    }

    for (let attempt = 0; attempt < 2; attempt += 1) {
      const response = await request(app)
        .post('/login')
        .send({ email: 'success@example.com', password: 'bad' });
      expect(response.status).toBe(401);
    }

    const blocked = await request(app)
      .post('/login')
      .send({ email: 'success@example.com', password: 'bad' });
    expect(blocked.status).toBe(429);
  });

  test('normalizes email casing and surrounding spaces', async () => {
    const app = createApp();

    expect(
      (
        await request(app)
          .post('/login')
          .send({ email: 'A@x.com', password: 'bad' })
      ).status
    ).toBe(401);
    expect(
      (
        await request(app)
          .post('/login')
          .send({ email: ' a@x.com ', password: 'bad' })
      ).status
    ).toBe(401);

    const blocked = await request(app)
      .post('/login')
      .send({ email: 'a@X.com', password: 'bad' });
    expect(blocked.status).toBe(429);
  });

  test('uses the no-email bucket for missing and non-string email values', async () => {
    const app = createApp();

    expect((await request(app).post('/login').send({ password: 'bad' })).status).toBe(401);
    expect((await request(app).post('/login').send({ email: 123, password: 'bad' })).status).toBe(
      401
    );

    const blocked = await request(app).post('/login').send({ password: 'bad' });
    expect(blocked.status).toBe(429);
  });

  test('counts different emails together for an IP limiter', async () => {
    const app = createApp('ip');

    expect(
      (await request(app).post('/login').send({ email: 'first@example.com', password: 'bad' }))
        .status
    ).toBe(401);
    expect(
      (await request(app).post('/login').send({ email: 'second@example.com', password: 'bad' }))
        .status
    ).toBe(401);

    const blocked = await request(app)
      .post('/login')
      .send({ email: 'third@example.com', password: 'bad' });
    expect(blocked.status).toBe(429);
  });

  test('returns retryAfterSeconds for account and IP limits', async () => {
    for (const keyType of ['account', 'ip']) {
      const app = createApp(keyType);
      for (let attempt = 0; attempt < 3; attempt += 1) {
        const response = await request(app)
          .post('/login')
          .send({ email: `retry-${keyType}@example.com`, password: 'bad' });
        if (attempt < 2) {
          expect(response.status).toBe(401);
          continue;
        }

        expect(response.status).toBe(429);
        expect(response.body.retryAfterSeconds).toEqual(expect.any(Number));
        expect(response.body.retryAfterSeconds).toBeGreaterThanOrEqual(1);
        expect(response.body.retryAfterSeconds).toBeLessThanOrEqual(60);
      }
    }
  });

  test('skips the limiter in test mode by default', async () => {
    const app = createApp('account', {});

    for (let attempt = 0; attempt < 3; attempt += 1) {
      const response = await request(app)
        .post('/login')
        .send({ email: 'test-mode@example.com', password: 'bad' });
      expect(response.status).toBe(401);
    }
  });
});
