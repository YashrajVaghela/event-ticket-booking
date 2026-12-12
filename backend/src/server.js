// Entry point on your own computer: connect to MongoDB, then start the server.
require('dotenv').config();
const app = require('./app');
const connectDatabase = require('./db');

async function startServer() {
  await connectDatabase();
  console.log('MongoDB connected');

  app.listen(process.env.PORT, (error) => {
    // In Express 5 a start-up problem (like "port already in use") comes here.
    if (error) {
      console.error('Server could not start:', error.message);
      process.exit(1);
    }
    console.log(`Server running on port ${process.env.PORT}`);
  });
}

startServer().catch((error) => {
  console.error('Server could not start:', error.message);
  process.exit(1);
});
