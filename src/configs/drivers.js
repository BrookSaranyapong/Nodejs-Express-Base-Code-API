require('dotenv').config();

// Per-module data-store selection. Each module's composition root reads its own
// driver here and picks the matching repository implementation. 'mock' means an
// in-memory repository seeded with JSON fixtures (no DB connection).
module.exports = {
  PRODUCTS_DRIVER: process.env.PRODUCTS_DRIVER ?? 'mongo',
  ORDERS_DRIVER: process.env.ORDERS_DRIVER ?? 'mock',
  INVENTORY_DRIVER: process.env.INVENTORY_DRIVER ?? 'sqlite',
};
