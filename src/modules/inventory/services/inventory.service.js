const { makeErrors } = require('../../../common/errors/make-errors');
const { INVENTORY_RESPONSE } = require('../constants/inventory.response');

const errs = makeErrors(INVENTORY_RESPONSE);

class InventoryService {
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
    const item = await this.repo.findById(id);
    if (!item) {
      throw errs.NOT_FOUND();
    }
    return item;
  }
}

module.exports = InventoryService;
