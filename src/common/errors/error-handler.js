const ApplicationError = require('./application-error');
const responseBuilder = require('../utils/response-builder');
const logger = require('../utils/logger');

// Factory: each module builds its own error middleware from its OWN response
// catalog. Mount it at the END of the module's router:
//   router.use(createErrorHandler(MODULE_RESPONSE));
//
// It is decoupled from Zod: request validation is handled upfront by the
// validation middleware (safeParse), which already forwards a VALIDATION_ERROR
// ApplicationError. Anything that reaches here that is NOT an ApplicationError
// is genuinely unexpected (a bug, a DB failure, an internal .parse() that threw)
// — log the source error and return a generic INTERNAL_ERROR.
module.exports = (moduleResponse) =>
  function errorHandler(err, req, res, _next) {
    if (err instanceof ApplicationError) {
      return responseBuilder.ErrorBuilder(res, err);
    }

    logger.error(`Unhandled error on ${req.method} ${req.originalUrl}`, { stack: err.stack });
    return responseBuilder.ErrorBuilder(res, new ApplicationError(moduleResponse.ERROR.INTERNAL_ERROR));
  };
