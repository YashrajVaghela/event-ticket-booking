const Booking = require('../models/booking.model');
const eventService = require('./event.service');

// Book tickets for an event and take them from the seats.
async function bookTickets(eventId, userId, tickets) {
  const event = await eventService.findEventById(eventId);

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
