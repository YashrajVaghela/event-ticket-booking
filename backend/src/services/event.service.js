const mongoose = require('mongoose');
const Event = require('../models/event.model');
const AppError = require('../utils/app-error');

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

// Throw a clear error if any event detail is missing or wrong.
function checkEventDetails(details) {
  const { code, name, venue, category, date, price, seatsAvailable } = details;

  if (!code || !name || !venue || !category || !date ||
      price === undefined || seatsAvailable === undefined) {
    throw new AppError(400, 'Code, name, venue, category, date, price and seats are required');
  }
  if (!CATEGORIES.includes(category)) {
    throw new AppError(400, 'Category must be concert, conference, sports or theatre');
  }
  if (isNaN(new Date(date).getTime())) {
    throw new AppError(400, 'Date is not valid');
  }
  if (typeof price !== 'number' || price < 0) {
    throw new AppError(400, 'Price must be a number, 0 or more');
  }
  if (!Number.isInteger(seatsAvailable) || seatsAvailable < 0) {
    throw new AppError(400, 'Seats must be a whole number, 0 or more');
  }
}

// Throw 409 if another event already uses this code.
// "ownEventId" is the event being updated (it may keep its own code), or null when creating.
async function checkCodeIsFree(code, ownEventId) {
  const codeTaken = await Event.exists({ code: code, _id: { $ne: ownEventId } });
  if (codeTaken) {
    throw new AppError(409, 'Event code is already used');
  }
}

// Save a new event in the database.
async function createEvent(details) {
  checkEventDetails(details);
  await checkCodeIsFree(details.code, null);

  const event = await Event.create(details);
  return event;
}

// Events that have not started yet, soonest first.
async function listUpcomingEvents() {
  const events = await Event.find({ date: { $gt: new Date() } }).sort({ date: 1 });
  return events;
}

// Find one event by id, or throw 404.
async function findEventById(id) {
  if (!mongoose.isValidObjectId(id)) {
    throw new AppError(404, 'Event not found');
  }
  const event = await Event.findById(id);
  if (!event) {
    throw new AppError(404, 'Event not found');
  }
  return event;
}

// Change an event. The result must still pass every check.
async function updateEvent(id, changes) {
  const event = await findEventById(id);

  // The event as it will look after the changes.
  const updated = { ...event.toObject(), ...changes };
  checkEventDetails(updated);
  await checkCodeIsFree(updated.code, event._id);

  const { code, name, venue, category, date, price, seatsAvailable } = updated;
  event.set({ code, name, venue, category, date, price, seatsAvailable });
  await event.save();
  return event;
}

// Remove an event, or throw 404 if it does not exist.
async function deleteEvent(id) {
  const event = await findEventById(id);
  await event.deleteOne();
}

module.exports = { createEvent, listUpcomingEvents, updateEvent, deleteEvent };
