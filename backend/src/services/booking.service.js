const Booking = require('../models/booking.model');
const eventService = require('./event.service');
const AppError = require('../utils/app-error');

// Book tickets for an event and take them from the seats.
async function bookTickets(eventId, userId, tickets) {
  if (!Number.isInteger(tickets) || tickets < 1) {
    throw new AppError(400, 'Tickets must be a whole number, 1 or more');
  }

  const event = await eventService.findEventById(eventId);

  if (event.date <= new Date()) {
    throw new AppError(400, 'This event has already started');
  }
  if (tickets > event.seatsAvailable) {
    throw new AppError(400, 'Only ' + event.seatsAvailable + ' seats are left');
  }

  event.seatsAvailable = event.seatsAvailable - tickets;
  await event.save();

  const booking = await Booking.create({
    user: userId,
    event: event._id,
    tickets: tickets,
    totalPrice: event.price * tickets,
  });
  return booking;
}

module.exports = { bookTickets };
