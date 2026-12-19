// Mock repository: no DB connection, seeded JSON fixtures. Same contract as the
// Sequelize repository.
class OrderMemoryRepository {
  constructor() {
    this.orders = [
      { id: 1, productSku: 'SKU-001', quantity: 2, total: 59.98, status: 'paid' },
      { id: 2, productSku: 'SKU-002', quantity: 1, total: 15.5, status: 'pending' },
    ];
    this.seq = this.orders.length;
  }

  async create(data) {
    const row = { id: ++this.seq, total: 0, status: 'pending', ...data };
    this.orders.push(row);
    return row;
  }

  async findAll() {
    return this.orders;
  }

  async findById(id) {
    return this.orders.find((order) => order.id === Number(id)) ?? null;
  }
}

module.exports = OrderMemoryRepository;
