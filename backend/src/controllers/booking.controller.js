const bookingService = require('../services/booking.service');

async function bookTickets(req, res) {
  const booking = await bookingService.bookTickets(req.params.id, req.user.id, req.body.tickets);
  res.status(201).json({ booking });
}

async function listMyBookings(req, res) {
  const bookings = await bookingService.listMyBookings(req.user.id);
  res.status(200).json({ bookings });
}

async function cancelBooking(req, res) {
  const booking = await bookingService.cancelBooking(req.params.id, req.user.id);
  res.status(200).json({ booking });
}

module.exports = { bookTickets, listMyBookings, cancelBooking };
