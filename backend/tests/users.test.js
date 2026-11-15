const {
  useTestDb,
  loginAs,
  authGet,
  authPatch,
  authDelete,
  User,
  createThrowawayUser,
  cleanupThrowawayUsers,
  factoryByCode,
  expectNoPrivateFields
} = require('./helpers');

useTestDb();

describe('Admin user management', () => {
  let adminToken;
  let managerToken;
  let cairo;
  let giza;

  beforeAll(async () => {
    [adminToken, managerToken] = await Promise.all([
      loginAs('admin@cocacola.com'),
      loginAs('manager@cocacola.com')
    ]);
    cairo = await factoryByCode('CAI-01');
    giza = await factoryByCode('GIZ-01');
  });

  afterAll(async () => {
    await cleanupThrowawayUsers();
  });

  test('lists users, applies role/factory/search filters and pagination', async () => {
    expect((await authGet(managerToken, '/api/users')).status).toBe(403);
    const all = await authGet(adminToken, '/api/users');
    expect(all.status).toBe(200);
    expect(all.body.meta.total).toBe(await User.countDocuments());
    expectNoPrivateFields(all.body);

    const role = await authGet(adminToken, '/api/users?role=plant_manager');
    expect(role.body.data.every((user) => user.role === 'plant_manager')).toBe(true);
    expect(role.body.meta.total).toBe(await User.countDocuments({ role: 'plant_manager' }));

    const factory = await authGet(adminToken, `/api/users?factoryId=${giza._id}`);
    expect(factory.body.data.every((user) => user.assignedFactory?.id === String(giza._id))).toBe(true);
    expect(factory.body.meta.total).toBe(await User.countDocuments({ assignedFactory: giza._id }));

    const search = await authGet(adminToken, '/api/users?search=giza');
    expect(search.body.data.some((user) => user.email === 'giza.manager@cocacola.com')).toBe(true);

    const page = await authGet(adminToken, '/api/users?page=1&limit=2');
    expect(page.body.meta).toMatchObject({ page: 1, limit: 2, total: await User.countDocuments() });
    expect(page.body.data.length).toBeLessThanOrEqual(2);
  });

  test('reads and updates a throwaway user; rejects protected fields', async () => {
    const user = await createThrowawayUser(adminToken);
    const get = await authGet(adminToken, `/api/users/${user.id}`);
    expect(get.status).toBe(200);
    expect(get.body.data.user.email).toBe(user.email);
    expectNoPrivateFields(get.body);

    const update = await authPatch(adminToken, `/api/users/${user.id}`, {
      name: 'Edited Test Account',
      role: 'plant_manager',
      assignedFactory: String(giza._id)
    });
    expect(update.status).toBe(200);
    expectNoPrivateFields(update.body);
    expect(update.body.data.user).toMatchObject({
      name: 'Edited Test Account',
      role: 'plant_manager',
      assignedFactory: { id: String(giza._id) }
    });
    expect((await authPatch(adminToken, `/api/users/${user.id}`, { email: 'changed@example.com' })).status).toBe(400);
    expect((await authPatch(adminToken, `/api/users/${user.id}`, { password: 'Changed@123' })).status).toBe(400);
    const deleted = await authDelete(adminToken, `/api/users/${user.id}`);
    expect(deleted.status).toBe(200);
    expectNoPrivateFields(deleted.body);
    expect((await authGet(adminToken, `/api/users/${user.id}`)).status).toBe(404);
  });

  test('blocks self-delete and self-role change; permits demoting a different admin', async () => {
    const admin = await User.findOne({ email: 'admin@cocacola.com' }).select('_id').lean();
    expect((await authDelete(adminToken, `/api/users/${admin._id}`)).status).toBe(400);
    expect((await authPatch(adminToken, `/api/users/${admin._id}`, { role: 'plant_manager' })).status).toBe(400);

    const otherAdmin = await createThrowawayUser(adminToken, { role: 'admin', assignedFactory: null });
    const demotion = await authPatch(adminToken, `/api/users/${otherAdmin.id}`, {
      role: 'plant_manager',
      assignedFactory: String(cairo._id)
    });
    expect(demotion.status).toBe(200);
    expect(demotion.body.data.user.role).toBe('plant_manager');
    await authDelete(adminToken, `/api/users/${otherAdmin.id}`).expect(200);
  });
});
