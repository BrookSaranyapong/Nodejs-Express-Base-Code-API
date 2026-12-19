const ApplicationError = require('../../../common/errors/application-error');
const { PRODUCT_RESPONSE } = require('../constants/product.response');

class ProductService {
  constructor(repo) {
    this.repo = repo;
  }

  create(data) {
    return this.repo.create(data);
  }

  list() {
    return this.repo.findAll();
  }

  async getById(id) {
    const product = await this.repo.findById(id);
    if (!product) {
      throw new ApplicationError(PRODUCT_RESPONSE.ERROR.NOT_FOUND);
    }
    return product;
  }
}

module.exports = ProductService;
