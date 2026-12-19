const { Product } = require('../models');

const toProduct = (doc) =>
  doc ? { id: doc._id.toString(), name: doc.name, price: doc.price, description: doc.description } : null;

class ProductMongoRepository {
  async create(data) {
    return toProduct(await Product.create(data));
  }

  async findAll() {
    return (await Product.find()).map(toProduct);
  }

  async findById(id) {
    try {
      return toProduct(await Product.findById(id));
    } catch {
      return null;
    }
  }
}

module.exports = ProductMongoRepository;
