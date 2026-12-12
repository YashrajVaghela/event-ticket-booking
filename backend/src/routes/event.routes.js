const express = require('express');
const authenticate = require('../middleware/authenticate');
const requireAdmin = require('../middleware/require-admin');
const eventController = require('../controllers/event.controller');
const bookingController = require('../controllers/booking.controller');

const router = express.Router();

router.post('/', authenticate, requireAdmin, eventController.createEvent);
router.get('/', authenticate, eventController.listUpcomingEvents);
router.get('/search', authenticate, eventController.searchEvents);
router.put('/:id', authenticate, requireAdmin, eventController.updateEvent);
router.delete('/:id', authenticate, requireAdmin, eventController.deleteEvent);

router.post('/:id/add-seats', authenticate, requireAdmin, eventController.addSeats);
router.post('/:id/book', authenticate, bookingController.bookTickets);

module.exports = router;
