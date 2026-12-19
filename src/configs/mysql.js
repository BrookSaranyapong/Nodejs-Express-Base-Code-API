const { Sequelize } = require('sequelize');
const { env } = require('../common/utils/env');

const mysql = new Sequelize(env('MYSQL_DATABASE', 'orders'), env('MYSQL_USER', 'root'), env('MYSQL_PASSWORD', ''), {
  host: env('MYSQL_HOST', 'localhost'),
  port: Number(env('MYSQL_PORT', 3306)),
  dialect: 'mysql',
  logging: false,
});

async function syncMySQL() {
  await mysql.authenticate();
  await mysql.sync();
}

module.exports = { mysql, syncMySQL };
