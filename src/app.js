const express = require('express');
const morgan = require('morgan');
const logger = require('./common/utils/logger');
const requestContext = require('./common/middlewares/request-context.middleware');
const authRouter = require('./modules/auth');
const inventoryRouter = require('./modules/inventory');
const orderRouter = require('./modules/orders');
const productRouter = require('./modules/products');

const app = express();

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

module.exports = app;
