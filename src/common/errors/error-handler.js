const ApplicationError = require('./application-error');
const { makeErrors } = require('./make-errors');
const responseBuilder = require('../utils/response-builder');
const logger = require('../utils/logger');

module.exports = (moduleResponse) => {
  const errs = makeErrors(moduleResponse);

  return function errorHandler(err, req, res, _next) {
    if (err instanceof ApplicationError) {
      return responseBuilder.ErrorBuilder(res, err);
    }

    logger.error(`Unhandled error on ${req.method} ${req.originalUrl}`, { stack: err.stack });
    return responseBuilder.ErrorBuilder(res, errs.INTERNAL_ERROR());
  };
};
