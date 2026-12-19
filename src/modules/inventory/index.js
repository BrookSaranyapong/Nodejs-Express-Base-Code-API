const { Router } = require('express');
const { validate } = require('../../common/validation/validate');
const { PaginationQuerySchema } = require('../../common/validation/pagination.query');
const createErrorHandler = require('../../common/errors/error-handler');
const { INVENTORY_DRIVER } = require('../../configs/drivers');
const InventoryService = require('./services/inventory.service');
const InventoryController = require('./controllers/inventory.controller');
const { CreateInventorySchema } = require('./validations/inventory.validation');
const { INVENTORY_RESPONSE } = require('./constants/inventory.response');

const makeRepo = {
  sqlite: () => new (require('./repositories/inventory.sequelize.repository'))(),
  mock: () => new (require('./repositories/inventory.memory.repository'))(),
};
let buildRepo = makeRepo[INVENTORY_DRIVER];
if (!buildRepo) {
  buildRepo = makeRepo.sqlite;
}
const repo = buildRepo();
const controller = new InventoryController(new InventoryService(repo));

const router = Router();
router.use((req, res, next) => {
  res.locals.service = INVENTORY_RESPONSE.SERVICE;
  next();
});
router.post('/', validate({ body: CreateInventorySchema }, INVENTORY_RESPONSE), controller.create);
router.get('/', validate({ query: PaginationQuerySchema }, INVENTORY_RESPONSE), controller.list);
router.get('/:id', controller.getById);
router.use(createErrorHandler(INVENTORY_RESPONSE));

module.exports = router;
