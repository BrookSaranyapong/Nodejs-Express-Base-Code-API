const keyOf = (token) => `refresh:${token}`;

class RefreshTokenRedisRepository {
  constructor(client) {
    if (client) {
      this.client = client;
    } else {
      this.client = require('../../../configs/redis').redis;
    }
  }

  async save(token, userId, ttlSeconds) {
    if (ttlSeconds > 0) {
      await this.client.set(keyOf(token), String(userId), 'EX', ttlSeconds);
    } else {
      await this.client.set(keyOf(token), String(userId));
    }
  }

  async find(token) {
    const userId = await this.client.get(keyOf(token));
    if (!userId) {
      return null;
    }
    return { userId: Number(userId) };
  }

  async delete(token) {
    return this.client.del(keyOf(token));
  }
}

module.exports = RefreshTokenRedisRepository;
