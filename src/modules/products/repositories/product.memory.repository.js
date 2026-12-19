class ProductMemoryRepository {
  constructor() {
    this.products = [
      { id: '1', name: 'Keyboard', price: 29.99, description: 'Mechanical keyboard' },
      { id: '2', name: 'Mouse', price: 15.5, description: 'Wireless mouse' },
    ];
    this.seq = this.products.length;
  }

  async create(data) {
    const row = { id: String(++this.seq), description: null, ...data };
    this.products.push(row);
    return row;
  }

  async findAll() {
    return this.products;
  }

  async findById(id) {
    return this.products.find((product) => product.id === String(id));
  }
}

module.exports = ProductMemoryRepository;
