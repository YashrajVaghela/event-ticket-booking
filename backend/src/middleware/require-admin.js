const AppError = require('../utils/app-error');

/**
 * Lets the request through only if the logged-in user is an admin.
 * Must run after authenticate, because it reads req.user.
 */
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') {
    return next(new AppError(403, 'Only an admin can do this'));
  }
  next();
}

module.exports = requireAdmin;