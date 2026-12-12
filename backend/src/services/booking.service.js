const mongoose = require('mongoose');
const Booking = require('../models/booking.model');
const Event = require('../models/event.model');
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
  // ONE database step: take the seats only if enough seats are left.
  // Two people booking at the same moment cannot both take the last seat.
  const updatedEvent = await Event.findOneAndUpdate(
    { _id: event._id, seatsAvailable: { $gte: tickets } },
    { $inc: { seatsAvailable: -tickets } },
    { new: true }
  );
  if (!updatedEvent) {
    const latestEvent = await Event.findById(event._id);
    throw new AppError(400, 'Only ' + latestEvent.seatsAvailable + ' seats are left');
  }

  const booking = await Booking.create({
    user: userId,
    event: event._id,
    tickets: tickets,
    totalPrice: updatedEvent.price * tickets,
  });
  return booking;
}

// All bookings of one user, newest first, with the event details filled in.
async function listMyBookings(userId) {
  const bookings = await Booking.find({ user: userId })
    .populate('event')
    .sort({ bookedAt: -1, _id: -1 }); // _id breaks a tie when two bookings have the same time
  return bookings;
}

// Cancel a booking: only the owner, only before the event starts, never twice.
// The tickets go back to the event's seats.
async function cancelBooking(bookingId, userId) {
  if (!mongoose.isValidObjectId(bookingId)) {
    throw new AppError(404, 'Booking not found');
  }
  const booking = await Booking.findById(bookingId).populate('event');
  if (!booking) {
    throw new AppError(404, 'Booking not found');
  }
  if (booking.user.toString() !== userId) {
    throw new AppError(403, 'You can only cancel your own booking');
  }
  if (booking.status === 'cancelled') {
    throw new AppError(400, 'This booking is already cancelled');
  }
  if (booking.event.date <= new Date()) {
    throw new AppError(400, 'This event has already started');
  }

  // ONE database step: change the status only if it is still "confirmed".
  // Two cancel requests at the same moment cannot both give the seats back.
  const cancelledBooking = await Booking.findOneAndUpdate(
    { _id: booking._id, status: 'confirmed' },
    { status: 'cancelled' },
    { new: true }
  );
  if (!cancelledBooking) {
    throw new AppError(400, 'This booking is already cancelled');
  }

  await Event.updateOne(
    { _id: booking.event._id },
    { $inc: { seatsAvailable: booking.tickets } }
  );
  return cancelledBooking;
}

module.exports = { bookTickets, listMyBookings, cancelBooking };
