const { randomUUID } = require('node:crypto');
const { run } = require('../utils/request-context');

// Must be mounted FIRST in src/index.js, before every other middleware and all
// routers. Establishes a per-request context store for the whole request
// lifecycle. Uses als.run() (never enterWith()) so the store is scoped to this
// request and cleaned up automatically.
module.exports = function requestContext(req, res, next) {
  const requestId = req.headers['x-request-id'] || randomUUID();
  res.setHeader('x-request-id', requestId);
  run({ requestId, userId: null }, () => next());
};
