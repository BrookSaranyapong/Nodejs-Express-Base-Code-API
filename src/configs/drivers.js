require('dotenv').config();
const { env } = require('../common/utils/env');

module.exports = {
  PRODUCTS_DRIVER: env('PRODUCTS_DRIVER', 'mongo'),
  ORDERS_DRIVER: env('ORDERS_DRIVER', 'mock'),
  INVENTORY_DRIVER: env('INVENTORY_DRIVER', 'sqlite'),
  AUTH_DRIVER: env('AUTH_DRIVER', 'sqlite'),
  TOKEN_DRIVER: env('TOKEN_DRIVER', 'sqlite'),
};
