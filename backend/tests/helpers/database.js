const crypto = require('crypto');
const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');

let testServer;

// Start a temporary MongoDB and connect to it
async function startDatabase() {
  testServer = await MongoMemoryServer.create({ instance: { launchTimeout: 60000 } });
  // A new database name for each test file, so files running at the same time never share data.
  await mongoose.connect(testServer.getUri(), { dbName: 'test-' + crypto.randomUUID() });
}

// Empty every collection, so one test cannot affect another
async function clearDatabase() {
  for (const collection of Object.values(mongoose.connection.collections)) {
    await collection.deleteMany({});
  }
}

// Disconnect and stop the temporary MongoDB
async function stopDatabase() {
  await mongoose.disconnect();
  await testServer.stop();
}

module.exports = { startDatabase, clearDatabase, stopDatabase };