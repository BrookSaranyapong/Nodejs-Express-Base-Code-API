const { asyncHandler } = require('../../../common/utils/async-handler');
const responseBuilder = require('../../../common/utils/response-builder');
const { AUTH_RESPONSE } = require('../constants/auth.response');

class AuthController {
  constructor(authService) {
    this.authService = authService;
    this.response = responseBuilder;
  }

  register = asyncHandler(async (req, res) => {
    const user = await this.authService.register(res.locals.validated.body);
    return this.response.ResponseSuccessWithData(res, user, AUTH_RESPONSE.SUCCESS.REGISTER);
  });

  login = asyncHandler(async (req, res) => {
    const data = await this.authService.login(res.locals.validated.body);
    return this.response.ResponseSuccessWithData(res, data, AUTH_RESPONSE.SUCCESS.LOGIN);
  });

  refresh = asyncHandler(async (req, res) => {
    const tokens = await this.authService.refresh(res.locals.validated.body);
    return this.response.ResponseSuccessWithData(res, tokens, AUTH_RESPONSE.SUCCESS.REFRESH);
  });

  logout = asyncHandler(async (req, res) => {
    await this.authService.logout(res.locals.validated.body);
    return this.response.ResponseSuccessWithData(res, { ok: true }, AUTH_RESPONSE.SUCCESS.LOGOUT);
  });

  me = asyncHandler(async (req, res) => {
    const user = await this.authService.getUserById(req.user.id);
    return this.response.ResponseSuccessWithData(res, user, AUTH_RESPONSE.SUCCESS.ME);
  });

  admin = asyncHandler(async (req, res) => {
    return this.response.ResponseSuccessWithData(res, { id: req.user.id, role: req.user.role }, AUTH_RESPONSE.SUCCESS.ME);
  });
}

module.exports = AuthController;
