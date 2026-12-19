const { User, RefreshToken } = require('../models');

class AuthSequelizeRepository {
  findUserByEmail(email) {
    return User.findOne({ where: { email } });
  }

  findUserById(id) {
    return User.findByPk(id);
  }

  createUser({ email, passwordHash, name }) {
    return User.create({ email, passwordHash, name });
  }

  saveRefreshToken(token, userId) {
    return RefreshToken.create({ token, userId });
  }

  findRefreshToken(token) {
    return RefreshToken.findOne({ where: { token } });
  }

  deleteRefreshToken(token) {
    return RefreshToken.destroy({ where: { token } });
  }
}

module.exports = AuthSequelizeRepository;
