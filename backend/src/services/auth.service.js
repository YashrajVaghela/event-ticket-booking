const bcrypt = require('bcrypt');
const User = require('../models/user.model');
const AppError = require('../utils/app-error');
const jwt = require('jsonwebtoken');

// Save a new user. Only the hash of the password is stored.
async function register({ name, email, password }) {
  if (!name || !email || !password) {
    throw new AppError(400, 'Name, email and password are required');
  }
  if (typeof name !== 'string' || typeof email !== 'string' || typeof password !== 'string') {
    throw new AppError(400, 'Name, email and password must be text');
  }

  // Remove extra spaces. Email is saved in small letters.
  name = name.trim();
  email = email.trim().toLowerCase();

  if (!name) {
    throw new AppError(400, 'Name, email and password are required');
  }
  // Simple shape check: something @ something . something
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new AppError(400, 'Email is not valid');
  }
  if (password.length < 6) {
    throw new AppError(400, 'Password must be at least 6 characters');
  }

  const emailTaken = await User.exists({ email });
  if (emailTaken) {
    throw new AppError(409, 'Email is already registered');
  }

  const passwordHash = await bcrypt.hash(password, 10);
  const user = await User.create({ name, email, passwordHash });

  return toPublicUser(user);
}

// Check email and password, then give a token that proves who the user is.
async function login({ email, password }) {
  const user = await User.findOne({ email });
  const passwordMatches = user && (await bcrypt.compare(password, user.passwordHash));
  if (!passwordMatches) {
    throw new AppError(401, 'Email or password is incorrect');
  }

  const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: '1d',
  });

  return { token, user: toPublicUser(user) };
}

// Only the details that are safe to send to the browser.
function toPublicUser(user) {
  return { id: user.id, name: user.name, email: user.email, role: user.role };
}

module.exports = { register, login };