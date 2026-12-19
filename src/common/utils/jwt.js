const jwt = require('jsonwebtoken');
const { CONFIG } = require('../constants/config');

const signAccess = (payload) => jwt.sign(payload, CONFIG.ACCESS_SECRET, { expiresIn: CONFIG.ACCESS_TTL });
const signRefresh = (payload) => jwt.sign(payload, CONFIG.REFRESH_SECRET, { expiresIn: CONFIG.REFRESH_TTL });
const verifyAccess = (token) => jwt.verify(token, CONFIG.ACCESS_SECRET);
const verifyRefresh = (token) => jwt.verify(token, CONFIG.REFRESH_SECRET);
const decode = (token) => jwt.decode(token);

module.exports = { signAccess, signRefresh, verifyAccess, verifyRefresh, decode };
