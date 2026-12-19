const { sequelize } = require('../../../configs/db');
const defineInventory = require('./inventory.model');

const Inventory = defineInventory(sequelize);

module.exports = { Inventory };
