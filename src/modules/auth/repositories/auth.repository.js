const { User, RefreshToken } = require('../models');

// Pure data access — no business logic. Exported as a class so the composition
// root constructs it and injects it into the service (and tests can swap it).
class AuthRepository {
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

  // Returns the number of rows removed (0 when the token was not found).
  deleteRefreshToken(token) {
    return RefreshToken.destroy({ where: { token } });
  }
}

module.exports = AuthRepository;
