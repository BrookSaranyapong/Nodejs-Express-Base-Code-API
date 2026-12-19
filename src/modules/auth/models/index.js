const { sequelize } = require('../../../configs/db');
const defineUser = require('./user.model');
const defineRefreshToken = require('./refresh-token.model');

// Single place that owns the sequelize instance for this module: initialize
// each model, wire associations, and expose the models (not sequelize itself).
const User = defineUser(sequelize);
const RefreshToken = defineRefreshToken(sequelize);

User.hasMany(RefreshToken, { foreignKey: 'userId', as: 'refreshTokens' });
RefreshToken.belongsTo(User, { foreignKey: 'userId', as: 'user' });

module.exports = { User, RefreshToken };
