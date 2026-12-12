const eventService = require('../services/event.service');

async function createEvent(req, res) {
  const event = await eventService.createEvent(req.body);
  res.status(201).json({ event });
}

module.exports = { createEvent };
