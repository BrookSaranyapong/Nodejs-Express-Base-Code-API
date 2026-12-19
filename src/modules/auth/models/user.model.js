const { Model, DataTypes } = require('sequelize');

// Defined as a factory so the model never reaches into the db config itself —
// models/index.js owns the sequelize instance and wires everything together.
module.exports = (sequelize) => {
  class User extends Model {}

  User.init(
    {
      email: { type: DataTypes.STRING, allowNull: false, unique: true },
      passwordHash: { type: DataTypes.STRING, allowNull: false },
      name: { type: DataTypes.STRING },
      role: { type: DataTypes.STRING, allowNull: false, defaultValue: 'user' },
    },
    { sequelize, modelName: 'User', tableName: 'users', timestamps: true }
  );

  return User;
};
