const ApplicationError = require('../../../common/errors/application-error');
const { verifyAccess } = require('../../../common/utils/jwt');
const { setUserId } = require('../../../common/utils/request-context');
const { AUTH_RESPONSE } = require('../constants/auth.response');

module.exports = function authenticate(req, res, next) {
  const header = req.headers.authorization;
  if (!header) {
    return next(new ApplicationError(AUTH_RESPONSE.ERROR.UNAUTHORIZED));
  }

  const [scheme, token] = header.split(' ');
  if (!(scheme === 'Bearer' && token)) {
    return next(new ApplicationError(AUTH_RESPONSE.ERROR.UNAUTHORIZED));
  }

  try {
    const payload = verifyAccess(token);
    req.user = { id: payload.sub, role: payload.role };
    setUserId(payload.sub);
    return next();
  } catch {
    return next(new ApplicationError(AUTH_RESPONSE.ERROR.UNAUTHORIZED));
  }
};
