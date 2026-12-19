const { sequelize } = require('../../../configs/db');
const defineInventory = require('./inventory.model');

// Inventory lives on the shared SQLite connection.
const Inventory = defineInventory(sequelize);

module.exports = { Inventory };
