const { Inventory } = require('../models');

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
