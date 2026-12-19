const express = require('express');
const morgan = require('morgan');
const logger = require('./common/utils/logger');
const requestContext = require('./common/middlewares/request-context.middleware');
const app = express();

require('dotenv').config();
const { syncDB } = require('./configs/db');
const { PRODUCTS_DRIVER, ORDERS_DRIVER } = require('./configs/drivers');
const {
  CONFIG: { PORT },
} = require('./common/constants/config');
const authRouter = require('./modules/auth');
const inventoryRouter = require('./modules/inventory');
const orderRouter = require('./modules/orders');
const productRouter = require('./modules/products');

app.use(requestContext);
app.use(morgan('tiny', { stream: { write: (message) => logger.info(message.trim()) } }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/auth', authRouter);
app.use('/inventory', inventoryRouter);
app.use('/orders', orderRouter);
app.use('/products', productRouter);

app.get('/', (req, res) => {
  res.send('hello api ');
});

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
