const { Router } = require('express');
const { validate } = require('../../common/validation/validate');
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
const repo = (makeRepo[ORDERS_DRIVER] ?? makeRepo.mock)();
const controller = new OrderController(new OrderService(repo));

const router = Router();
router.post('/', validate({ body: CreateOrderSchema }, ORDER_RESPONSE), controller.create);
router.get('/', controller.list);
router.get('/:id', controller.getById);
router.use(createErrorHandler(ORDER_RESPONSE));

module.exports = router;
