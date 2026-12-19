const { Model, DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  class Inventory extends Model {}

  Inventory.init(
    {
      sku: { type: DataTypes.STRING, allowNull: false, unique: true },
      quantity: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
      location: { type: DataTypes.STRING },
    },
    { sequelize, modelName: 'Inventory', tableName: 'inventories', timestamps: true }
  );

  return Inventory;
};
