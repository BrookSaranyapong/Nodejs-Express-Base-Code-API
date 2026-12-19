const { Router } = require('express');
const { validate } = require('../../common/validation/validate');
const createErrorHandler = require('../../common/errors/error-handler');
const authenticate = require('./middlewares/authenticate.middleware');
const { AUTH_DRIVER, TOKEN_DRIVER } = require('../../configs/drivers');
const ArgonService = require('../../common/utils/argon');
const AuthService = require('./services/auth.service');
const AuthController = require('./controllers/auth.controller');
const { AUTH_RESPONSE } = require('./constants/auth.response');
const { RegisterSchema } = require('./validations/register.validation');
const { LoginSchema } = require('./validations/login.validation');
const { RefreshSchema } = require('./validations/refresh.validation');
const { PaginationQuerySchema } = require('./validations/pagination.validation');
const { UserIdParamsSchema } = require('./validations/userParams.validation');

// Composition root: the user store and the refresh-token store are chosen
// independently (refresh tokens can live on Redis with TTL while users stay on
// SQL). Lazy require so an unused driver's deps/connection never load.
const makeUserRepo = {
  sqlite: () => new (require('./repositories/user.sqlite.repository'))(),
  mock: () => new (require('./repositories/user.memory.repository'))(),
};
const makeTokenRepo = {
  sqlite: () => new (require('./repositories/refresh-token.sqlite.repository'))(),
  mock: () => new (require('./repositories/refresh-token.memory.repository'))(),
  redis: () => new (require('./repositories/refresh-token.redis.repository'))(),
};

let buildUserRepo = makeUserRepo[AUTH_DRIVER];
if (!buildUserRepo) {
  buildUserRepo = makeUserRepo.sqlite;
}
let buildTokenRepo = makeTokenRepo[TOKEN_DRIVER];
if (!buildTokenRepo) {
  buildTokenRepo = makeTokenRepo.sqlite;
}

const authController = new AuthController(new AuthService(buildUserRepo(), buildTokenRepo(), new ArgonService()));

const router = Router();

router.use((req, res, next) => {
  res.locals.service = AUTH_RESPONSE.SERVICE;
  next();
});

router.get('/me', authenticate, authController.me);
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
