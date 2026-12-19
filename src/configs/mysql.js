const { Sequelize } = require('sequelize');

// Dedicated MySQL connection (used by the Orders module). Constructing the
// instance does not connect — connection happens in syncMySQL().
const mysql = new Sequelize(
  process.env.MYSQL_DATABASE ?? 'orders',
  process.env.MYSQL_USER ?? 'root',
  process.env.MYSQL_PASSWORD ?? '',
  {
    host: process.env.MYSQL_HOST ?? 'localhost',
    port: Number(process.env.MYSQL_PORT ?? 3306),
    dialect: 'mysql',
    logging: false,
  }
);

async function syncMySQL() {
  await mysql.authenticate();
  await mysql.sync();
}

module.exports = { mysql, syncMySQL };
