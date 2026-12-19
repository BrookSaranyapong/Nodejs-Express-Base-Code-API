const { asyncHandler } = require('../../../common/utils/async-handler');
const responseBuilder = require('../../../common/utils/response-builder');
const { AUTH_RESPONSE } = require('../constants/auth.response');

// Thin HTTP layer: reads the validated/stripped input from res.locals.validated
// (set by the validation middleware), calls the injected service, and formats
// the response with this service's own success code. No business logic.
class AuthController {
  constructor(authService) {
    this.authService = authService;
    this.response = responseBuilder;
  }

  // POST /auth/register
  register = asyncHandler(async (req, res) => {
    const user = await this.authService.register(res.locals.validated.body);
    return this.response.ResponseSuccessWithData(res, user, AUTH_RESPONSE.SUCCESS.REGISTER);
  });

  // POST /auth/login
  login = asyncHandler(async (req, res) => {
    const data = await this.authService.login(res.locals.validated.body);
    return this.response.ResponseSuccessWithData(res, data, AUTH_RESPONSE.SUCCESS.LOGIN);
  });

  // POST /auth/refresh
  refresh = asyncHandler(async (req, res) => {
    const tokens = await this.authService.refresh(res.locals.validated.body);
    return this.response.ResponseSuccessWithData(res, tokens, AUTH_RESPONSE.SUCCESS.REFRESH);
  });

  // POST /auth/logout
  logout = asyncHandler(async (req, res) => {
    await this.authService.logout(res.locals.validated.body);
    return this.response.ResponseSuccessWithData(res, { ok: true }, AUTH_RESPONSE.SUCCESS.LOGOUT);
  });

  // GET /auth/me
  me = asyncHandler(async (req, res) => {
    const user = { name: 'BrookSaranyapong Testing' };
    return this.response.ResponseSuccessWithData(res, user, AUTH_RESPONSE.SUCCESS.ME);
  });
}

module.exports = AuthController;
