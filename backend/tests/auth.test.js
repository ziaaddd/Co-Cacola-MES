const jwt = require('jsonwebtoken');
const {
  app,
  request,
  User,
  useTestDb,
  loginAs,
  authGet
} = require('./helpers');

useTestDb();

describe('Authentication', () => {
  test('login returns a token and a safe user shape', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'admin@cocacola.com', password: 'Test@1234' });

    expect(response.status).toBe(200);
    expect(response.body).toMatchObject({
      success: true,
      data: {
        user: {
          name: expect.any(String),
          email: 'admin@cocacola.com',
          role: 'admin',
          assignedFactory: null,
          id: expect.any(String),
          createdAt: expect.any(String)
        },
        token: expect.any(String)
      }
    });
    expect(JSON.stringify(response.body)).not.toMatch(/password|_id|__v|updatedAt/i);
  });

  test.each([
    ['wrong password', { email: 'admin@cocacola.com', password: 'incorrect' }],
    ['unknown email', { email: 'missing@cocacola.com', password: 'Test@1234' }]
  ])('rejects login with %s', async (_label, body) => {
    const response = await request(app).post('/api/auth/login').send(body);
    expect(response.status).toBe(401);
    expect(response.body).toMatchObject({ success: false, message: expect.any(String) });
  });

  test('returns 400 for a missing login body', async () => {
    const response = await request(app).post('/api/auth/login').send({});
    expect(response.status).toBe(400);
  });

  test('rejects missing, malformed, and incorrectly signed bearer tokens', async () => {
    const admin = await User.findOne({ email: 'admin@cocacola.com' }).select('_id').lean();
    const badSignature = jwt.sign({ sub: String(admin._id) }, 'an incorrect test signing secret');
    const cases = [
      request(app).get('/api/auth/me'),
      request(app).get('/api/auth/me').set('Authorization', 'Bearer not-a-jwt'),
      request(app).get('/api/auth/me').set('Authorization', `Bearer ${badSignature}`)
    ];

    for (const call of cases) {
      const response = await call;
      expect(response.status).toBe(401);
    }
  });

  test('GET /auth/me returns the current user without a password', async () => {
    const token = await loginAs('admin@cocacola.com');
    const response = await authGet(token, '/api/auth/me');

    expect(response.status).toBe(200);
    expect(response.body.data.user).toMatchObject({
      id: expect.any(String),
      name: expect.any(String),
      email: 'admin@cocacola.com',
      role: 'admin',
      assignedFactory: null
    });
    expect(JSON.stringify(response.body)).not.toMatch(/password|_id|__v/i);
  });

  test('serves the root and OpenAPI JSON publicly', async () => {
    expect((await request(app).get('/')).status).toBe(200);
    expect((await request(app).get('/api-docs.json')).status).toBe(200);
  });
});
