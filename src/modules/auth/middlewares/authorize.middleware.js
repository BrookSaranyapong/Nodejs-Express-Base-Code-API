const { makeErrors } = require('../../../common/errors/make-errors');
const { AUTH_RESPONSE } = require('../constants/auth.response');

const errs = makeErrors(AUTH_RESPONSE);

module.exports = (...roles) =>
  function authorize(req, res, next) {
    if (!req.user) {
      return next(errs.UNAUTHORIZED());
    }
    if (!roles.includes(req.user.role)) {
      return next(errs.FORBIDDEN());
    }
    return next();
  };
