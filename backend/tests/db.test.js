const mongoose = require('mongoose');
const { MongoMemoryServer } = require('mongodb-memory-server');
const connectDatabase = require('../src/db');

let testServer;

beforeAll(async () => {
  // 60 seconds to start, like the other tests: when many test files start at once, it can be slow.
  testServer = await MongoMemoryServer.create({ instance: { launchTimeout: 60000 } });
  process.env.MONGO_URI = testServer.getUri('db-test');
});

afterAll(async () => {
  await mongoose.disconnect();
  await testServer.stop();
});

describe('connectDatabase', () => {
  it('connects, and is safe to call again', async () => {
    await connectDatabase();
    await connectDatabase(); // the second call reuses the same connection

    expect(mongoose.connection.readyState).toBe(1); // 1 = connected
  });
});
