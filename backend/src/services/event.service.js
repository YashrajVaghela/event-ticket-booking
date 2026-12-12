const Event = require('../models/event.model');

// Save a new event in the database.
async function createEvent(details) {
  const event = await Event.create(details);
  return event;
}

module.exports = { createEvent };
