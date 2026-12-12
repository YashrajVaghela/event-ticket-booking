const jwt = require('jsonwebtoken');
const AppError = require('../utils/app-error');

/**
 * Lets the request through only if it has a valid login token.
 * Puts { id, role } on req.user for the code that runs after it.
 */
function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new AppError(401, 'Please log in to continue'));
  }

  try {
    const { id, role } = jwt.verify(token, process.env.JWT_SECRET);
    req.user = { id, role };
    next();
  } catch {
    next(new AppError(401, 'Please log in to continue'));
  }
}

module.exports = authenticate;