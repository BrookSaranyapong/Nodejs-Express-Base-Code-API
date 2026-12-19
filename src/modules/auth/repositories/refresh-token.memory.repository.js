class RefreshTokenMemoryRepository {
  constructor() {
    this.tokens = new Map();
  }

  async save(token, userId) {
    this.tokens.set(token, userId);
  }

  async find(token) {
    if (!this.tokens.has(token)) {
      return null;
    }
    return { userId: this.tokens.get(token) };
  }

  async delete(token) {
    return this.tokens.delete(token) ? 1 : 0;
  }
}

module.exports = RefreshTokenMemoryRepository;
