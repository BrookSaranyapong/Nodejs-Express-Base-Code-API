const ApplicationError = require('../errors/application-error');

const PARTS = ['body', 'query', 'params'];

// Validation middleware factory. Validates the given request parts with
// safeParse (no throwing), collects per-field errors as string[] (so multiple
// messages on the same field are not overwritten), and on failure forwards the
// module's own VALIDATION_ERROR via next(err). On success the stripped /
// transformed data is stored on res.locals.validated — Express 5 makes
// req.query read-only, so we never mutate req.
//
//   router.post('/', validate({ body: CreateSchema }, MODULE_RESPONSE), handler)
function validate(schemas, moduleResponse) {
  return (req, res, next) => {
    const validated = {};
    const errors = {};

    for (const part of PARTS) {
      const schema = schemas[part];
      if (!schema) continue;

      const result = schema.safeParse(req[part]);
      if (result.success) {
        validated[part] = result.data;
      } else {
        for (const issue of result.error.issues) {
          const key = issue.path.join('.') || '_';
          (errors[key] ??= []).push(issue.message);
        }
      }
    }

    if (Object.keys(errors).length > 0) {
      return next(new ApplicationError(moduleResponse.ERROR.VALIDATION_ERROR, { errors }));
    }

    res.locals.validated = validated;
    next();
  };
}

module.exports = { validate };
