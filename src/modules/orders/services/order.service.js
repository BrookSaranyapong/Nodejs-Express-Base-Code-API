const { makeErrors } = require('../../../common/errors/make-errors');
const { ORDER_RESPONSE } = require('../constants/order.response');

const errs = makeErrors(ORDER_RESPONSE);

class OrderService {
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
    const order = await this.repo.findById(id);
    if (!order) {
      throw errs.NOT_FOUND();
    }
    return order;
  }
}

module.exports = OrderService;
