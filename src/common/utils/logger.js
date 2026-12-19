const winston = require('winston');
const { getRequestId, getUserId } = require('./request-context');
const { env } = require('./env');

const isProd = process.env.NODE_ENV === 'production';

const injectContext = winston.format((info) => {
  const requestId = getRequestId();
  const userId = getUserId();
  if (requestId) info.requestId = requestId;
  if (userId) info.userId = userId;
  return info;
});

const devFormat = winston.format.combine(
  injectContext(),
  winston.format.timestamp({ format: 'YYYY-MM-DD HH:mm:ss' }),
  winston.format.colorize(),
  winston.format.printf((info) => {
    const { timestamp, level, message, requestId, userId, stack } = info;
    const ctx = requestId ? ` [req:${requestId}${userId ? ` user:${userId}` : ''}]` : '';
    const line = `${timestamp} ${level}${ctx}: ${message}`;
    return stack ? `${line}\n${stack}` : line;
  })
);

const prodFormat = winston.format.combine(
  injectContext(),
  winston.format.timestamp(),
  winston.format.errors({ stack: true }),
  winston.format.json()
);

const logger = winston.createLogger({
  level: env('LOG_LEVEL', isProd ? 'info' : 'debug'),
  format: isProd ? prodFormat : devFormat,
  transports: [new winston.transports.Console()],
});

module.exports = logger;
