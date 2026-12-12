// Entry point for Vercel. Vercel calls this function for every request.
// It makes sure the database is connected, then lets our Express app answer.
require('dotenv').config();
const app = require('../src/app');
const connectDatabase = require('../src/db');

module.exports = async function handler(req, res) {
  await connectDatabase();
  return app(req, res);
};
