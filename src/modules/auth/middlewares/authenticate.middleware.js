const { makeErrors } = require('../../../common/errors/make-errors');
const { verifyAccess } = require('../../../common/utils/jwt');
const { setUserId } = require('../../../common/utils/request-context');
const { AUTH_RESPONSE } = require('../constants/auth.response');

const errs = makeErrors(AUTH_RESPONSE);

module.exports = function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header) {
    return next(errs.UNAUTHORIZED());
  }

  const [scheme, token] = header.split(' ');
  if (!(scheme === 'Bearer' && token)) {
    return next(errs.UNAUTHORIZED());
  }

  try {
    const payload = verifyAccess(token);
    req.user = { id: payload.sub, role: payload.role };
    setUserId(payload.sub);
    return next();
  } catch {
    return next(errs.UNAUTHORIZED());
  }
};
