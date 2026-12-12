const jwt = require('jsonwebtoken');

// Make a login token for tests, without a real user in the database.
function tokenFor(role) {
  return jwt.sign({ id: 'test-user-id', role: role }, process.env.JWT_SECRET);
}

module.exports = { tokenFor };