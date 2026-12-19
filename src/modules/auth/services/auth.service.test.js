const AuthService = require('./auth.service');

const makeHasher = () => ({
  hashPassword: async (plain) => `hashed:${plain}`,
  verifyPassword: async (plain, hash) => hash === `hashed:${plain}`,
});

const makeUserRepo = (seed = []) => {
  const users = seed.map((user) => ({ ...user }));
  let seq = users.length;
  return {
    users,
    findByEmail: async (email) => users.find((user) => user.email === email),
    findById: async (id) => users.find((user) => user.id === Number(id)),
    create: async ({ email, passwordHash, name }) => {
      const user = { id: ++seq, email, passwordHash, name, role: 'user' };
      users.push(user);
      return user;
    },
  };
};

const makeTokenRepo = () => {
  const store = new Map();
  return {
    store,
    save: async (token, userId) => {
      store.set(token, userId);
    },
    find: async (token) => (store.has(token) ? { userId: store.get(token) } : null),
    delete: async (token) => (store.delete(token) ? 1 : 0),
  };
};

const seededUser = { id: 1, email: 'a@b.com', passwordHash: 'hashed:password123', name: 'A', role: 'user' };

describe('AuthService', () => {
  it('register creates a user and never returns passwordHash', async () => {
    const svc = new AuthService(makeUserRepo(), makeTokenRepo(), makeHasher());
    const user = await svc.register({ email: 'new@b.com', password: 'password123', name: 'New' });
    expect(user).toMatchObject({ email: 'new@b.com', name: 'New', role: 'user' });
    expect(user).not.toHaveProperty('passwordHash');
  });

  it('register rejects a duplicate email (EMAIL_TAKEN)', async () => {
    const svc = new AuthService(makeUserRepo([seededUser]), makeTokenRepo(), makeHasher());
    await expect(svc.register({ email: 'a@b.com', password: 'password123', name: 'Dup' })).rejects.toMatchObject({
      code: 11400,
      http: 400,
    });
  });

  it('login returns tokens for valid credentials', async () => {
    const svc = new AuthService(makeUserRepo([seededUser]), makeTokenRepo(), makeHasher());
    const result = await svc.login({ email: 'a@b.com', password: 'password123' });
    expect(result.user).toMatchObject({ id: 1, email: 'a@b.com' });
    expect(typeof result.accessToken).toBe('string');
    expect(typeof result.refreshToken).toBe('string');
  });

  it('login rejects wrong password and unknown user (INVALID_CREDENTIALS)', async () => {
    const svc = new AuthService(makeUserRepo([seededUser]), makeTokenRepo(), makeHasher());
    await expect(svc.login({ email: 'a@b.com', password: 'nope' })).rejects.toMatchObject({ code: 11401 });
    await expect(svc.login({ email: 'ghost@b.com', password: 'password123' })).rejects.toMatchObject({ code: 11401 });
  });

  it('refresh rotates tokens and invalidates the old one', async () => {
    const svc = new AuthService(makeUserRepo([seededUser]), makeTokenRepo(), makeHasher());
    const { refreshToken: rt1 } = await svc.login({ email: 'a@b.com', password: 'password123' });
    const rotated = await svc.refresh({ refreshToken: rt1 });
    expect(rotated.refreshToken).not.toBe(rt1);
    await expect(svc.refresh({ refreshToken: rt1 })).rejects.toMatchObject({ code: 11402 });
    await expect(svc.refresh({ refreshToken: rotated.refreshToken })).resolves.toHaveProperty('refreshToken');
  });

  it('logout removes the token; a second logout fails', async () => {
    const svc = new AuthService(makeUserRepo([seededUser]), makeTokenRepo(), makeHasher());
    const { refreshToken } = await svc.login({ email: 'a@b.com', password: 'password123' });
    await expect(svc.logout({ refreshToken })).resolves.toMatchObject({ success: true });
    await expect(svc.logout({ refreshToken })).rejects.toMatchObject({ code: 11402 });
  });

  it('getUserById returns a public user or throws USER_NOT_FOUND', async () => {
    const svc = new AuthService(makeUserRepo([seededUser]), makeTokenRepo(), makeHasher());
    await expect(svc.getUserById(1)).resolves.toMatchObject({ id: 1, email: 'a@b.com' });
    await expect(svc.getUserById(999)).rejects.toMatchObject({ code: 11404, http: 404 });
  });
});
