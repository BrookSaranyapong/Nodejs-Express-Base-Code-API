const { sequelize } = require('../../../configs/db');
const defineUser = require('./user.model');
const defineRefreshToken = require('./refresh-token.model');

const User = defineUser(sequelize);
const RefreshToken = defineRefreshToken(sequelize);

module.exports = { User, RefreshToken };
