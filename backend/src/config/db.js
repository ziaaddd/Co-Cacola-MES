require('dotenv').config();
const mongoose = require("mongoose");
const configureDnsServers = require('./dns');

/**
 * Connect to MongoDB.
 * @param {string} [uri]
 * @returns {Promise<typeof mongoose>}
 */
async function connectDb(uri = process.env.MONGODB_URI, options = {}) {
  if (!uri) {
    throw new Error("MONGODB_URI is required to connect to MongoDB");
  }

  configureDnsServers();
  await mongoose.connect(uri, options);
  console.info("Connected to MongoDB");
  return mongoose;
}

module.exports = connectDb;
