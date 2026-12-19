const { mysql } = require('../../../configs/mysql');
const defineOrder = require('./order.model');

const Order = defineOrder(mysql);

module.exports = { Order };
