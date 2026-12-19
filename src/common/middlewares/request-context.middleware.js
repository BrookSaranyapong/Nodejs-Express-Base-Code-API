const { randomUUID } = require('node:crypto');
const { run } = require('../utils/request-context');

module.exports = function requestContext(req, res, next) {
  let requestId = req.headers['x-request-id'];
  if (!requestId) {
    requestId = randomUUID();
  }
  res.setHeader('x-request-id', requestId);
  run({ requestId, userId: null }, () => next());
};
