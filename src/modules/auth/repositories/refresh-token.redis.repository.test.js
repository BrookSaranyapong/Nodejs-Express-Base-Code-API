const RefreshTokenRedisRepository = require('./refresh-token.redis.repository');

const makeFakeRedis = () => {
  const store = new Map();
  return {
    store,
    set: async (key, value) => {
      store.set(key, value);
    },
    get: async (key) => (store.has(key) ? store.get(key) : null),
    del: async (key) => (store.delete(key) ? 1 : 0),
  };
};

describe('RefreshTokenRedisRepository', () => {
  it('save then find returns the userId under a prefixed key', async () => {
    const redis = makeFakeRedis();
    const repo = new RefreshTokenRedisRepository(redis);
    await repo.save('tok-1', 42, 3600);
    expect(redis.store.has('refresh:tok-1')).toBe(true);
    expect(await repo.find('tok-1')).toEqual({ userId: 42 });
  });

  it('find returns null when the token is missing', async () => {
    const repo = new RefreshTokenRedisRepository(makeFakeRedis());
    expect(await repo.find('nope')).toBeNull();
  });

  it('delete removes the token', async () => {
    const redis = makeFakeRedis();
    const repo = new RefreshTokenRedisRepository(redis);
    await repo.save('tok-2', 7, 3600);
    expect(await repo.delete('tok-2')).toBe(1);
    expect(await repo.find('tok-2')).toBeNull();
  });
});
