const mongoose = require('mongoose');

// Dedicated MongoDB connection (used by the Products module).
async function connectMongo() {
  await mongoose.connect(process.env.MONGO_URI ?? 'mongodb://localhost:27017/products');
}

module.exports = { mongoose, connectMongo };
