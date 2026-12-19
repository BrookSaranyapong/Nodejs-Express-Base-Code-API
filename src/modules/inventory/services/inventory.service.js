const ApplicationError = require('../../../common/errors/application-error');
const { INVENTORY_RESPONSE } = require('../constants/inventory.response');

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
      throw new ApplicationError(INVENTORY_RESPONSE.ERROR.NOT_FOUND);
    }
    return item;
  }
}

module.exports = InventoryService;
