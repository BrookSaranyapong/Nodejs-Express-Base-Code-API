const ApplicationError = require('../errors/application-error');

const PARTS = ['body', 'query', 'params'];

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
          let key = issue.path.join('.');
          if (!key) {
            key = '_';
          }
          if (!errors[key]) {
            errors[key] = [];
          }
          errors[key].push(issue.message);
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
