const AppError = require('../utils/app-error');

// The last stop for every error. Always answers with JSON: { message }.
function errorHandler(error, req, res, next) {
  if (error instanceof AppError) {
    return res.status(error.statusCode).json({ message: error.message });
  }

  // express.json() could not read the body.
  if (error.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'The request body is not valid JSON' });
  }

  console.error(error);
  res.status(500).json({ message: 'Something went wrong' });
}

module.exports = errorHandler;
