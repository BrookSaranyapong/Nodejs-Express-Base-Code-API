const { Router } = require('express');
const { validate } = require('../../common/validation/validate');
const { PaginationQuerySchema } = require('../../common/validation/pagination.query');
const createErrorHandler = require('../../common/errors/error-handler');
const { PRODUCTS_DRIVER } = require('../../configs/drivers');
const ProductService = require('./services/product.service');
const ProductController = require('./controllers/product.controller');
const { CreateProductSchema } = require('./validations/product.validation');
const { PRODUCT_RESPONSE } = require('./constants/product.response');

const makeRepo = {
  mongo: () => new (require('./repositories/product.mongo.repository'))(),
  mock: () => new (require('./repositories/product.memory.repository'))(),
};
let buildRepo = makeRepo[PRODUCTS_DRIVER];
if (!buildRepo) {
  buildRepo = makeRepo.mongo;
}
const repo = buildRepo();
const controller = new ProductController(new ProductService(repo));

const router = Router();
router.use((req, res, next) => {
  res.locals.service = PRODUCT_RESPONSE.SERVICE;
  next();
});
router.post('/', validate({ body: CreateProductSchema }, PRODUCT_RESPONSE), controller.create);
router.get('/', validate({ query: PaginationQuerySchema }, PRODUCT_RESPONSE), controller.list);
router.get('/:id', controller.getById);
router.use(createErrorHandler(PRODUCT_RESPONSE));

module.exports = router;
