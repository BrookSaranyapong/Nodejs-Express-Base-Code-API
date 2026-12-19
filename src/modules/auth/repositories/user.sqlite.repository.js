const { User } = require('../models');

class UserSqliteRepository {
  findByEmail(email) {
    return User.findOne({ where: { email } });
  }

  findById(id) {
    return User.findByPk(id);
  }

  create({ email, passwordHash, name }) {
    return User.create({ email, passwordHash, name });
  }
}

module.exports = UserSqliteRepository;
