const { redis } = require('../../../configs/redis');

const keyOf = (token) => `refresh:${token}`;

class RefreshTokenRedisRepository {
  async save(token, userId, ttlSeconds) {
    if (ttlSeconds > 0) {
      await redis.set(keyOf(token), String(userId), 'EX', ttlSeconds);
    } else {
      await redis.set(keyOf(token), String(userId));
    }
  }

  async find(token) {
    const userId = await redis.get(keyOf(token));
    if (!userId) {
      return null;
    }
    return { userId: Number(userId) };
  }

  async delete(token) {
    return redis.del(keyOf(token));
  }
}

module.exports = RefreshTokenRedisRepository;
