const { mysql } = require('../../../configs/mysql');
const defineOrder = require('./order.model');

// Orders live on the dedicated MySQL connection.
const Order = defineOrder(mysql);

module.exports = { Order };
