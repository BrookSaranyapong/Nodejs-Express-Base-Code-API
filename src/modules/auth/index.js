const { Router } = require('express');
const { validate } = require('../../common/validation/validate');
const createErrorHandler = require('../../common/errors/error-handler');
const ArgonService = require('../../common/utils/argon');
const AuthRepository = require('./repositories/auth.repository');
const AuthService = require('./services/auth.service');
const AuthController = require('./controllers/auth.controller');
const { AUTH_RESPONSE } = require('./constants/auth.response');
const { RegisterSchema } = require('./validations/register.validation');
const { LoginSchema } = require('./validations/login.validation');
const { RefreshSchema } = require('./validations/refresh.validation');
const { PaginationQuerySchema } = require('./validations/pagination.validation');
const { UserIdParamsSchema } = require('./validations/userParams.validation');

// Composition root: assemble concrete dependencies and wire the module's own
// error handler (built from this service's response catalog).
const authController = new AuthController(new AuthService(new AuthRepository(), new ArgonService()));

const router = Router();

router.get('/me', authController.me);
router.post('/register', validate({ body: RegisterSchema }, AUTH_RESPONSE), authController.register);
router.post('/login', validate({ body: LoginSchema }, AUTH_RESPONSE), authController.login);
router.post('/refresh', validate({ body: RefreshSchema }, AUTH_RESPONSE), authController.refresh);
router.post('/logout', validate({ body: RefreshSchema }, AUTH_RESPONSE), authController.logout);

router.get(
  '/users/:id',
  validate({ params: UserIdParamsSchema, query: PaginationQuerySchema }, AUTH_RESPONSE),
  (req, res) => {
    const { id } = res.locals.validated.params;
    const { page, limit } = res.locals.validated.query;
    res.send({ id, page, limit });
  }
);

router.use(createErrorHandler(AUTH_RESPONSE));

module.exports = router;
