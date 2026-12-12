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

// Save a new event in the database.
async function createEvent(details) {
  checkEventDetails(details);

  const codeTaken = await Event.exists({ code: details.code });
  if (codeTaken) {
    throw new AppError(409, 'Event code is already used');
  }

  const event = await Event.create(details);
  return event;
}

// Events that have not started yet, soonest first.
async function listUpcomingEvents() {
  const events = await Event.find({ date: { $gt: new Date() } }).sort({ date: 1 });
  return events;
}

module.exports = { createEvent, listUpcomingEvents };
