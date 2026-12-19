const { Inventory } = require('../models');

const toInventory = (row) =>
  row ? { id: row.id, sku: row.sku, quantity: row.quantity, location: row.location } : null;

class InventorySequelizeRepository {
  async create(data) {
    return toInventory(await Inventory.create(data));
  }

  async findAll({ limit, offset }) {
    const { rows, count } = await Inventory.findAndCountAll({ limit, offset });
    return { rows: rows.map(toInventory), total: count };
  }

  async findById(id) {
    return toInventory(await Inventory.findByPk(id));
  }
}

module.exports = InventorySequelizeRepository;
