const { env } = require('../utils/env');

exports.CONFIG = {
  APP_NAME: env('APP_NAME', 'nodejs-express-jwt'),
  SERVICE_NAME: env('SERVICE_NAME', 'auth-service'),
  ACCESS_SECRET: env('JWT_ACCESS_SECRET', 'dev-access-secret-change-me'),
  REFRESH_SECRET: env('JWT_REFRESH_SECRET', 'dev-refresh-secret-change-me'),
  ACCESS_TTL: env('ACCESS_TOKEN_TTL', '15m'),
  REFRESH_TTL: env('JWT_REFRESH_TTL', '7d'),
  PORT: env('PORT', 3000),
};
