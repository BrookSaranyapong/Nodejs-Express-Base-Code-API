function env(name, fallback) {
  const value = process.env[name];
  if (value === undefined) {
    return fallback;
  }
  return value;
}

module.exports = { env };
