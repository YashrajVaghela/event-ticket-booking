const mongoose = require('mongoose');

// The connection we started, so we connect only once and reuse it.
// (On Vercel the same code can be called many times; connecting again each time would be slow.)
let connecting = null;

/**
 * Connect to MongoDB using MONGO_URI from the environment.
 * Safe to call many times: it connects only once.
 */
async function connectDatabase() {
  if (!connecting) {
    connecting = mongoose.connect(process.env.MONGO_URI);
  }
  try {
    await connecting;
  } catch (error) {
    connecting = null; // let the next request try again
    throw error;
  }
}

module.exports = connectDatabase;
