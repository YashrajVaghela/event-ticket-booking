const bcrypt = require('bcrypt');
const User = require('../models/user.model');
const AppError = require('../utils/app-error');

// Save a new user. Only the hash of the password is stored.
async function register({ name, email, password }) {
  if (!name || !email || !password) {
  throw new AppError(400, 'Name, email and password are required');
  }
  const emailTaken = await User.exists({ email });
  if (emailTaken) {
  throw new AppError(409, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });

  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

module.exports = { register };