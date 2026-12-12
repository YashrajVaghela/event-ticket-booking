const express = require('express');
const authenticate = require('../middleware/authenticate');
const bookingController = require('../controllers/booking.controller');

const router = express.Router();

router.get('/me', authenticate, bookingController.listMyBookings);
router.post('/:id/cancel', authenticate, bookingController.cancelBooking);

module.exports = router;
