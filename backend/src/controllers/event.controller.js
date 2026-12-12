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

async function deleteEvent(req, res) {
  await eventService.deleteEvent(req.params.id);
  res.status(200).json({ message: 'Event deleted' });
}

async function searchEvents(req, res) {
  const events = await eventService.searchEvents(req.query);
  res.status(200).json({ events });
}

async function addSeats(req, res) {
  const event = await eventService.addSeats(req.params.id, req.body.seats);
  res.status(200).json({ event });
}

module.exports = {
  createEvent,
  listUpcomingEvents,
  updateEvent,
  deleteEvent,
  searchEvents,
  addSeats,
};
