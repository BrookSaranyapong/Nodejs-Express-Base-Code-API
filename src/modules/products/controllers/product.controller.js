const { asyncHandler } = require('../../../common/utils/async-handler');
const responseBuilder = require('../../../common/utils/response-builder');
const { PRODUCT_RESPONSE } = require('../constants/product.response');

class ProductController {
  constructor(service) {
    this.service = service;
    this.response = responseBuilder;
  }

  create = asyncHandler(async (req, res) => {
    return this.response.ResponseSuccessWithData(res, await this.service.create(res.locals.validated.body), PRODUCT_RESPONSE.SUCCESS.CREATED);
  });

  list = asyncHandler(async (req, res) => {
    const { page, limit } = res.locals.validated.query;
    const { rows, total } = await this.service.list({ page, limit });
    return this.response.ResponseSuccessWithDataPaginate(res, rows, { page, limit, total }, PRODUCT_RESPONSE.SUCCESS.OK);
  });

  getById = asyncHandler(async (req, res) => {
    return this.response.ResponseSuccessWithData(res, await this.service.getById(req.params.id), PRODUCT_RESPONSE.SUCCESS.OK);
  });
}

module.exports = ProductController;
