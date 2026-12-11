const bcrypt = require('bcrypt');
const User = require('../models/user.model');

// Save a new user. Only the hash of the password is stored.
async function register({ name, email, password }) {
  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });

  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

module.exports = { register };