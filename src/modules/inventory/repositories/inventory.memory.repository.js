// Mock repository: no DB connection. Seeds JSON fixtures in the constructor so
// tests and local dev have data immediately. Same method contract as the
// Sequelize repository, so the composition root can swap one for the other.
class InventoryMemoryRepository {
  constructor() {
    this.items = [
      { id: 1, sku: 'SKU-001', quantity: 100, location: 'A1' },
      { id: 2, sku: 'SKU-002', quantity: 50, location: 'B2' },
    ];
    this.seq = this.items.length;
  }

  async create(data) {
    const row = { id: ++this.seq, quantity: 0, location: null, ...data };
    this.items.push(row);
    return row;
  }

  async findAll() {
    return this.items;
  }

  async findById(id) {
    return this.items.find((item) => item.id === Number(id)) ?? null;
  }
}

module.exports = InventoryMemoryRepository;
