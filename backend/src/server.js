require('dotenv').config();
const mongoose = require('mongoose');
const app = require('./app');

async function startServer() {
  await mongoose.connect(process.env.MONGO_URI);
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