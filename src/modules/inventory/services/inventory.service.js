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

  list() {
    return this.repo.findAll();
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
