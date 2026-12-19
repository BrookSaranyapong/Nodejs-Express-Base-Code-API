const { asyncHandler } = require('../../../common/utils/async-handler');
const responseBuilder = require('../../../common/utils/response-builder');
const { INVENTORY_RESPONSE } = require('../constants/inventory.response');

class InventoryController {
  constructor(service) {
    this.service = service;
    this.response = responseBuilder;
  }

  create = asyncHandler(async (req, res) => {
    return this.response.ResponseSuccessWithData(res, await this.service.create(res.locals.validated.body), INVENTORY_RESPONSE.SUCCESS.CREATED);
  });

  list = asyncHandler(async (req, res) => {
    return this.response.ResponseSuccessWithData(res, await this.service.list(), INVENTORY_RESPONSE.SUCCESS.OK);
  });

  getById = asyncHandler(async (req, res) => {
    return this.response.ResponseSuccessWithData(res, await this.service.getById(req.params.id), INVENTORY_RESPONSE.SUCCESS.OK);
  });
}

module.exports = InventoryController;
