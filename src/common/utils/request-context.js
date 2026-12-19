const { AsyncLocalStorage } = require('node:async_hooks');

const als = new AsyncLocalStorage();

function run(store, fn) {
  return als.run(store, fn);
}

function getStore() {
  const store = als.getStore();
  if (!store) {
    return null;
  }
  return store;
}

function getRequestId() {
  const store = getStore();
  if (!store) {
    return null;
  }
  return store.requestId;
}

function getUserId() {
  const store = getStore();
  if (!store) {
    return null;
  }
  return store.userId;
}

function setUserId(userId) {
  const store = als.getStore();
  if (store) {
    store.userId = userId;
  }
}

module.exports = { als, run, getStore, getRequestId, getUserId, setUserId };
