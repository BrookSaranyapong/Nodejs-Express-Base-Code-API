const mongoose = require('mongoose');
const { env } = require('../common/utils/env');

async function connectMongo() {
  await mongoose.connect(env('MONGO_URI', 'mongodb://localhost:27017/products'));
}

module.exports = { mongoose, connectMongo };
