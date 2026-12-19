require('dotenv').config();

const app = require('./app');
const logger = require('./common/utils/logger');
const { syncDB } = require('./configs/db');
const { PRODUCTS_DRIVER, ORDERS_DRIVER } = require('./configs/drivers');
const {
  CONFIG: { PORT },
} = require('./common/constants/config');

(async () => {
  try {
    await syncDB();
    logger.info('SQLite connected');
  } catch (err) {
    logger.error('SQLite connection failed', { stack: err.stack });
  }

  if (PRODUCTS_DRIVER === 'mongo') {
    try {
      await require('./configs/mongo').connectMongo();
      logger.info('MongoDB connected');
    } catch (err) {
      logger.error('MongoDB connection failed', { stack: err.stack });
    }
  }

  if (ORDERS_DRIVER === 'mysql') {
    try {
      await require('./configs/mysql').syncMySQL();
      logger.info('MySQL connected');
    } catch (err) {
      logger.error('MySQL connection failed', { stack: err.stack });
    }
  }

  app.listen(PORT, () => logger.info(`Server listening on http://localhost:${PORT}`));
})();
