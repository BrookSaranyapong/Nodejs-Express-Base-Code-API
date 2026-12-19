const { makeErrors } = require('../../../common/errors/make-errors');
const { PRODUCT_RESPONSE } = require('../constants/product.response');

const errs = makeErrors(PRODUCT_RESPONSE);

class ProductService {
  constructor(repo) {
    this.repo = repo;
  }

  create(data) {
    return this.repo.create(data);
  }

  list({ page, limit }) {
    const offset = (page - 1) * limit;
    return this.repo.findAll({ limit, offset });
  }

  async getById(id) {
    const product = await this.repo.findById(id);
    if (!product) {
      throw errs.NOT_FOUND();
    }
    return product;
  }
}

module.exports = ProductService;
