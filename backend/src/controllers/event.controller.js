const eventService = require('../services/event.service');

async function createEvent(req, res) {
  const event = await eventService.createEvent(req.body);
  res.status(201).json({ event });
}

async function listUpcomingEvents(req, res) {
  const events = await eventService.listUpcomingEvents();
  res.status(200).json({ events });
}

async function updateEvent(req, res) {
  const event = await eventService.updateEvent(req.params.id, req.body);
  res.status(200).json({ event });
}

module.exports = { createEvent, listUpcomingEvents, updateEvent };
