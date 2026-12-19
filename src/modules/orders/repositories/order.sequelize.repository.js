const { Order } = require('../models');

const toOrder = (row) =>
  row
    ? {
        id: row.id,
        productSku: row.productSku,
        quantity: row.quantity,
        total: Number(row.total),
        status: row.status,
      }
    : null;

class OrderSequelizeRepository {
  async create(data) {
    return toOrder(await Order.create(data));
  }

  async findAll() {
    return (await Order.findAll()).map(toOrder);
  }

  async findById(id) {
    return toOrder(await Order.findByPk(id));
  }
}

module.exports = OrderSequelizeRepository;
