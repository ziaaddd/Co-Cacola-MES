const {
  app,
  request,
  useTestDb,
  loginAs,
  authPost,
  factoryByCode
} = require('./helpers');

useTestDb();

describe('Admin registration', () => {
  let adminToken;
  let managerToken;
  let cairoId;

  beforeAll(async () => {
    adminToken = await loginAs('admin@cocacola.com');
    managerToken = await loginAs('manager@cocacola.com');
    cairoId = String((await factoryByCode('CAI-01'))._id);
  });

  afterAll(async () => {
    await require('./helpers').cleanupThrowawayUsers();
  });

  test('admin creates a user who can subsequently log in', async () => {
    const email = `test.${Date.now()}.register@cocacola.com`;
    const response = await authPost(adminToken, '/api/auth/register', {
      name: 'Registered Test User',
      email,
      password: 'Test@1234',
      role: 'line_supervisor',
      assignedFactory: cairoId
    });

    expect(response.status).toBe(201);
    expect(response.body.data.user).toMatchObject({
      id: expect.any(String),
      email,
      role: 'line_supervisor',
      assignedFactory: { id: cairoId, name: expect.any(String) }
    });
    expect(JSON.stringify(response.body)).not.toMatch(/password|_id|__v/i);

    const login = await request(app).post('/api/auth/login').send({ email, password: 'Test@1234' });
    expect(login.status).toBe(200);
    const { authDelete, cleanupThrowawayUsers } = require('./helpers');
    try {
      await authDelete(adminToken, `/api/users/${response.body.data.user.id}`).expect(200);
    } finally {
      await cleanupThrowawayUsers();
    }
  });

  test('validates duplicate email, password, role, factory, and admin assignment', async () => {
    const email = `test.${Date.now()}.duplicate@cocacola.com`;
    const valid = {
      name: 'Registration Test',
      email,
      password: 'Test@1234',
      role: 'line_supervisor',
      assignedFactory: cairoId
    };

    expect((await authPost(adminToken, '/api/auth/register', valid)).status).toBe(201);
    expect((await authPost(adminToken, '/api/auth/register', valid)).status).toBe(409);
    expect((await authPost(adminToken, '/api/auth/register', { ...valid, email: `test.${Date.now()}.short@cocacola.com`, password: 'short' })).status).toBe(400);
    expect((await authPost(adminToken, '/api/auth/register', { ...valid, email: `test.${Date.now()}.role@cocacola.com`, role: 'operator' })).status).toBe(400);
    expect((await authPost(adminToken, '/api/auth/register', { ...valid, email: `test.${Date.now()}.missing@cocacola.com`, assignedFactory: undefined })).status).toBe(400);
    expect((await authPost(adminToken, '/api/auth/register', { ...valid, email: `test.${Date.now()}.badid@cocacola.com`, assignedFactory: 'invalid' })).status).toBe(400);
    expect((await authPost(adminToken, '/api/auth/register', { ...valid, email: `test.${Date.now()}.notfound@cocacola.com`, assignedFactory: 'aaaaaaaaaaaaaaaaaaaaaaaa' })).status).toBe(404);
    expect((await authPost(adminToken, '/api/auth/register', { ...valid, email: `test.${Date.now()}.admin@cocacola.com`, role: 'admin', assignedFactory: cairoId })).status).toBe(400);
    await require('./helpers').cleanupThrowawayUsers();
  });

  test('forbids managers and unauthenticated clients from registering users', async () => {
    const body = {
      name: 'Blocked User',
      email: `test.${Date.now()}.blocked@cocacola.com`,
      password: 'Test@1234',
      role: 'line_supervisor',
      assignedFactory: cairoId
    };
    expect((await authPost(managerToken, '/api/auth/register', body)).status).toBe(403);
    expect((await request(app).post('/api/auth/register').send(body)).status).toBe(401);
  });
});
