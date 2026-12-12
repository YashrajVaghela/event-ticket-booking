const bookingService = require('../services/booking.service');

async function bookTickets(req, res) {
  const booking = await bookingService.bookTickets(req.params.id, req.user.id, req.body.tickets);
  res.status(201).json({ booking });
}

module.exports = { bookTickets };
