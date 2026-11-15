const {
  app,
  request,
  useTestDb,
  loginAs,
  authGet,
  authPatch,
  createThrowawayUser,
  cleanupThrowawayUsers
} = require('./helpers');

useTestDb();

describe('Own profile and password settings', () => {
  let adminToken;
  let user;
  let userToken;

  beforeAll(async () => {
    adminToken = await loginAs('admin@cocacola.com');
  });

  afterAll(async () => {
    await cleanupThrowawayUsers();
  });

  beforeEach(async () => {
    user = await createThrowawayUser(adminToken);
    userToken = await loginAs(user.email);
  });

  afterEach(async () => {
    await cleanupThrowawayUsers();
  });

  test('updates only the profile name', async () => {
    const updated = await authPatch(userToken, '/api/auth/me', { name: 'Updated Test Name' });
    expect(updated.status).toBe(200);
    expect(updated.body.data.user.name).toBe('Updated Test Name');

    for (const field of ['role', 'email', 'assignedFactory']) {
      expect((await authPatch(userToken, '/api/auth/me', { [field]: 'not-allowed' })).status).toBe(400);
    }
    expect((await authPatch(userToken, '/api/auth/me', { name: 'X' })).status).toBe(400);
    expect((await authGet(userToken, '/api/auth/me')).body.data.user.name).toBe('Updated Test Name');
  });

  test('checks current password, rejects reuse, changes password, and restores it', async () => {
    expect((await authPatch(userToken, '/api/auth/change-password', {
      currentPassword: 'wrong-password',
      newPassword: 'Changed@123'
    })).status).toBe(400);
    expect((await authPatch(userToken, '/api/auth/change-password', {
      currentPassword: 'Test@1234',
      newPassword: 'Test@1234'
    })).status).toBe(400);
    expect((await authPatch(userToken, '/api/auth/change-password', {
      currentPassword: 'Test@1234',
      newPassword: 'short'
    })).status).toBe(400);

    const change = await authPatch(userToken, '/api/auth/change-password', {
      currentPassword: 'Test@1234',
      newPassword: 'Changed@123'
    });
    expect(change.status).toBe(200);

    expect((await request(app).post('/api/auth/login').send({
      email: user.email,
      password: 'Changed@123'
    })).status).toBe(200);
    expect((await request(app).post('/api/auth/login').send({
      email: user.email,
      password: 'Test@1234'
    })).status).toBe(401);

    const newToken = await loginAs(user.email, 'Changed@123');
    expect((await authPatch(newToken, '/api/auth/change-password', {
      currentPassword: 'Changed@123',
      newPassword: 'Test@1234'
    })).status).toBe(200);
  });
});
