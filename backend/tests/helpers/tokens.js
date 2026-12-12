const jwt = require('jsonwebtoken');

// Two fake user ids. They look like real MongoDB ids, so bookings can store them.
const USER_ID = '64a000000000000000000001';
const OTHER_USER_ID = '64a000000000000000000002';

// Make a login token for tests, without a real user in the database.
// userId is optional: by default the token belongs to USER_ID.
function tokenFor(role, userId = USER_ID) {
  return jwt.sign({ id: userId, role: role }, process.env.JWT_SECRET);
}

module.exports = { tokenFor, USER_ID, OTHER_USER_ID };
