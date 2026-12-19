const { RefreshToken } = require('../models');

class RefreshTokenSqliteRepository {
  save(token, userId) {
    return RefreshToken.create({ token, userId });
  }

  async find(token) {
    const row = await RefreshToken.findOne({ where: { token } });
    if (!row) {
      return null;
    }
    return { userId: row.userId };
  }

  delete(token) {
    return RefreshToken.destroy({ where: { token } });
  }
}

module.exports = RefreshTokenSqliteRepository;
