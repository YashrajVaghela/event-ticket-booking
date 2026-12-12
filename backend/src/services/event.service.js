const mongoose = require('mongoose');
const Event = require('../models/event.model');
const Booking = require('../models/booking.model');
const AppError = require('../utils/app-error');

const CATEGORIES = ['concert', 'conference', 'sports', 'theatre'];

// True if the value cannot be read as a date.
function isNotADate(value) {
  return isNaN(new Date(value).getTime());
}

// True if the value cannot be read as a number.
function isNotANumber(value) {
  return isNaN(Number(value));
}

const MAX_PRICE = 1000000;
const MAX_SEATS = 100000;
const MAX_IMAGE_URL_LENGTH = 500;

// True for text of 3 to 100 characters that has at least one letter.
// (So a name like "34" or "!!!" is not accepted.)
function isGoodText(value) {
  return typeof value === 'string' && value.length >= 3 && value.length <= 100 && /[a-zA-Z]/.test(value);
}

// Tidy the text fields: remove spaces at the start and end, and write the code in capitals.
// Values that are not text are left as they are, so the checks can reject them.
function cleanDetails(details) {
  const cleaned = { ...details };
  if (typeof cleaned.code === 'string') cleaned.code = cleaned.code.trim().toUpperCase();
  if (typeof cleaned.name === 'string') cleaned.name = cleaned.name.trim();
  if (typeof cleaned.venue === 'string') cleaned.venue = cleaned.venue.trim();
  if (typeof cleaned.imageUrl === 'string') {
    cleaned.imageUrl = cleaned.imageUrl.trim();
    // Empty text means "no photo".
    if (cleaned.imageUrl === '') cleaned.imageUrl = undefined;
  }
  return cleaned;
}

// Throw 400 if the date is now or in the past.
function checkDateIsInFuture(date) {
  if (new Date(date) <= new Date()) {
    throw new AppError(400, 'Event date must be in the future');
  }
}

// Throw a clear error if any event detail is missing or wrong.
function checkEventDetails(details) {
  const { code, name, venue, category, date, price, seatsAvailable, imageUrl } = details;

  if (!code || !name || !venue || !category || !date ||
      price === undefined || seatsAvailable === undefined) {
    throw new AppError(400, 'Code, name, venue, category, date, price and seats are required');
  }
  if (typeof code !== 'string' || !/^[A-Z0-9-]{3,20}$/.test(code)) {
    throw new AppError(400, 'Event code must be 3 to 20 letters, numbers or dashes');
  }
  if (!isGoodText(name)) {
    throw new AppError(400, 'Name must be 3 to 100 characters and include letters');
  }
  if (!isGoodText(venue)) {
    throw new AppError(400, 'Venue must be 3 to 100 characters and include letters');
  }
  if (!CATEGORIES.includes(category)) {
    throw new AppError(400, 'Category must be concert, conference, sports or theatre');
  }
  if (isNotADate(date)) {
    throw new AppError(400, 'Date is not valid');
  }
  if (typeof price !== 'number' || price < 0) {
    throw new AppError(400, 'Price must be a number, 0 or more');
  }
  if (price > MAX_PRICE) {
    throw new AppError(400, 'Price can be at most 1,000,000');
  }
  if (!Number.isInteger(seatsAvailable) || seatsAvailable < 0) {
    throw new AppError(400, 'Seats must be a whole number, 0 or more');
  }
  if (seatsAvailable > MAX_SEATS) {
    throw new AppError(400, 'Seats can be at most 100,000');
  }
  // The image URL is optional. If given, it must be a normal web link.
  if (imageUrl !== undefined) {
    if (typeof imageUrl !== 'string' || !/^https?:\/\//i.test(imageUrl)) {
      throw new AppError(400, 'Image URL must start with http:// or https://');
    }
    if (imageUrl.length > MAX_IMAGE_URL_LENGTH) {
      throw new AppError(400, 'Image URL can be at most 500 characters');
    }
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
  const cleaned = cleanDetails(details);
  checkEventDetails(cleaned);
  checkDateIsInFuture(cleaned.date);
  await checkCodeIsFree(cleaned.code, null);

  const event = await Event.create(cleaned);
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
  const updated = cleanDetails({ ...event.toObject(), ...changes });
  checkEventDetails(updated);
  // A new date must be in the future. (Other changes to an event are fine.)
  if (changes.date !== undefined) {
    checkDateIsInFuture(updated.date);
  }
  await checkCodeIsFree(updated.code, event._id);

  const { code, name, venue, category, date, price, seatsAvailable, imageUrl } = updated;
  event.set({ code, name, venue, category, date, price, seatsAvailable, imageUrl });
  await event.save();
  return event;
}

// Remove an event, or throw 404 if it does not exist.
// An event with confirmed bookings is not removed, so no booking points to a missing event.
async function deleteEvent(id) {
  const event = await findEventById(id);

  const hasBookings = await Booking.exists({ event: event._id, status: 'confirmed' });
  if (hasBookings) {
    throw new AppError(409, 'This event has bookings, so it cannot be deleted');
  }

  await event.deleteOne();
}

// Put a "\" before special characters, so a search for "C++" looks for the text "C++".
function escapeText(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// Search upcoming events. Every filter is optional.
// filters: name, venue (part of the text, any case), category,
// from, to (dates), minPrice, maxPrice (numbers).
async function searchEvents(filters) {
  const { name, venue, category, from, to, minPrice, maxPrice } = filters;

  if ((from && isNotADate(from)) || (to && isNotADate(to))) {
    throw new AppError(400, 'Search filters are not valid');
  }
  if ((minPrice && isNotANumber(minPrice)) || (maxPrice && isNotANumber(maxPrice))) {
    throw new AppError(400, 'Search filters are not valid');
  }

  // Start with "upcoming only", then add each filter that was given.
  const query = { date: { $gt: new Date() } };

  if (name) {
    query.name = { $regex: escapeText(name), $options: 'i' };
  }
  if (venue) {
    query.venue = { $regex: escapeText(venue), $options: 'i' };
  }
  if (category) {
    query.category = category;
  }
  if (from) {
    query.date.$gte = new Date(from);
  }
  if (to) {
    query.date.$lte = new Date(to);
  }
  if (minPrice || maxPrice) {
    query.price = {};
  }
  if (minPrice) {
    query.price.$gte = Number(minPrice);
  }
  if (maxPrice) {
    query.price.$lte = Number(maxPrice);
  }

  const events = await Event.find(query).sort({ date: 1 });
  return events;
}

// Add more seats to an event (admin). $inc adds in one database step.
async function addSeats(id, seats) {
  if (!Number.isInteger(seats) || seats < 1) {
    throw new AppError(400, 'Seats must be a whole number, 1 or more');
  }
  const event = await findEventById(id);

  const updatedEvent = await Event.findByIdAndUpdate(
    event._id,
    { $inc: { seatsAvailable: seats } },
    { new: true }
  );
  return updatedEvent;
}

module.exports = {
  addSeats,
  createEvent,
  listUpcomingEvents,
  updateEvent,
  deleteEvent,
  searchEvents,
  findEventById,
};
