const { AsyncLocalStorage } = require('node:async_hooks');

// Per-request store carried implicitly through async calls, so logging / tracing
// can read the current requestId/userId without threading them as parameters.
const als = new AsyncLocalStorage();

// Run `fn` with a fresh store bound to the current async context.
function run(store, fn) {
  return als.run(store, fn);
}

// Safe outside an HTTP request (server boot, cron job, unit test): returns null
// instead of throwing.
function getStore() {
  return als.getStore() ?? null;
}

function getRequestId() {
  return getStore()?.requestId ?? null;
}

function getUserId() {
  return getStore()?.userId ?? null;
}

function setUserId(userId) {
  const store = als.getStore();
  if (store) store.userId = userId;
}

module.exports = { als, run, getStore, getRequestId, getUserId, setUserId };
