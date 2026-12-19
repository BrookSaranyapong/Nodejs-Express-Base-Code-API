const { Inventory } = require('../models');

// Normalize rows to a plain, store-agnostic shape so every adapter returns the
// same thing and the service never sees DB-specific fields.
const toInventory = (row) =>
  row ? { id: row.id, sku: row.sku, quantity: row.quantity, location: row.location } : null;

class InventorySequelizeRepository {
  async create(data) {
    return toInventory(await Inventory.create(data));
  }

  async findAll() {
    return (await Inventory.findAll()).map(toInventory);
  }

  async findById(id) {
    return toInventory(await Inventory.findByPk(id));
  }
}

module.exports = InventorySequelizeRepository;
