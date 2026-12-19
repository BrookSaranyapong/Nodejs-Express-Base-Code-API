const ApplicationError = require('../../../common/errors/application-error');
const { ORDER_RESPONSE } = require('../constants/order.response');

class OrderService {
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
    const order = await this.repo.findById(id);
    if (!order) {
      throw new ApplicationError(ORDER_RESPONSE.ERROR.NOT_FOUND);
    }
    return order;
  }
}

module.exports = OrderService;
