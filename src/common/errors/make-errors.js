const ApplicationError = require('./application-error');

function makeErrors(moduleResponse) {
  const errs = {};
  for (const key of Object.keys(moduleResponse.ERROR)) {
    const entry = moduleResponse.ERROR[key];
    errs[key] = (detail) => new ApplicationError(entry, detail);
  }
  return errs;
}

module.exports = { makeErrors };
