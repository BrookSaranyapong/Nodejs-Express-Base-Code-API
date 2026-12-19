const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class RefreshToken extends Model {}

  RefreshToken.init(
    {
      token: { type: DataTypes.STRING, allowNull: false, unique: true },
      userId: { type: DataTypes.INTEGER, allowNull: false },
    },
    { sequelize, modelName: 'RefreshToken', tableName: 'refresh_tokens', timestamps: true }
  );

  return RefreshToken;
};
