const Redis = require('ioredis');
const logger = require('../common/utils/logger');

let client;
if (process.env.REDIS_URL) {
  client = new Redis(process.env.REDIS_URL);
} else {
  client = new Redis();
}

client.on('error', (err) => {
  logger.error('Redis connection error', { stack: err.stack });
});

module.exports = { redis: client };
