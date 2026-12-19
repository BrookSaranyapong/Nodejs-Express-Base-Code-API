const ApplicationError = require('./application-error');
const responseBuilder = require('../utils/response-builder');
const logger = require('../utils/logger');

module.exports = (moduleResponse) =>
  function errorHandler(err, req, res, _next) {
    if (err instanceof ApplicationError) {
      return responseBuilder.ErrorBuilder(res, err);
    }

    logger.error(`Unhandled error on ${req.method} ${req.originalUrl}`, { stack: err.stack });
    return responseBuilder.ErrorBuilder(res, new ApplicationError(moduleResponse.ERROR.INTERNAL_ERROR));
  };
