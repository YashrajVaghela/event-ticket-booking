const express = require('express');
const authenticate = require('../middleware/authenticate');
const requireAdmin = require('../middleware/require-admin');
const eventController = require('../controllers/event.controller');

const router = express.Router();

router.post('/', authenticate, requireAdmin, eventController.createEvent);
router.get('/', authenticate, eventController.listUpcomingEvents);

module.exports = router;
