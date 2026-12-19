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

  async findAll({ limit, offset }) {
    return { rows: this.orders.slice(offset, offset + limit), total: this.orders.length };
  }

  async findById(id) {
    return this.orders.find((order) => order.id === Number(id));
  }
}

module.exports = OrderMemoryRepository;
