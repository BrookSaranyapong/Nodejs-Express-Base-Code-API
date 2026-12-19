const { Router } = require('express');
const { validate } = require('../../common/validation/validate');
const { PaginationQuerySchema } = require('../../common/validation/pagination.query');
const createErrorHandler = require('../../common/errors/error-handler');
const { ORDERS_DRIVER } = require('../../configs/drivers');
const OrderService = require('./services/order.service');
const OrderController = require('./controllers/order.controller');
const { CreateOrderSchema } = require('./validations/order.validation');
const { ORDER_RESPONSE } = require('./constants/order.response');

const makeRepo = {
  mysql: () => new (require('./repositories/order.sequelize.repository'))(),
  mock: () => new (require('./repositories/order.memory.repository'))(),
};
let buildRepo = makeRepo[ORDERS_DRIVER];
if (!buildRepo) {
  buildRepo = makeRepo.mock;
}
const repo = buildRepo();
const controller = new OrderController(new OrderService(repo));

const router = Router();
router.use((req, res, next) => {
  res.locals.service = ORDER_RESPONSE.SERVICE;
  next();
});
router.post('/', validate({ body: CreateOrderSchema }, ORDER_RESPONSE), controller.create);
router.get('/', validate({ query: PaginationQuerySchema }, ORDER_RESPONSE), controller.list);
router.get('/:id', controller.getById);
router.use(createErrorHandler(ORDER_RESPONSE));

module.exports = router;
