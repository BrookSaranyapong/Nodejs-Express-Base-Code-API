const { Product } = require('../models');

// Map Mongo's _id to a plain `id` so the service/response never sees Mongo
// internals — the adapter hides the data store.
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
    // Invalid ObjectId throws a CastError — treat as "not found".
    try {
      return toProduct(await Product.findById(id));
    } catch {
      return null;
    }
  }
}

module.exports = ProductMongoRepository;
