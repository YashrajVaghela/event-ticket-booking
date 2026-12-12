const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth.routes');
const eventRoutes = require('./routes/event.routes');
const bookingRoutes = require('./routes/booking.routes');
const errorHandler = require('./middleware/error-handler');

const app = express();

// Only the frontend address (from .env) may call this API from a browser.
app.use(cors({ origin: process.env.CLIENT_URL }));
app.use(express.json());

app.get('/api/health', (req, res) => {
    res.status(200).json({ status: 'ok' });
});

app.use('/api/auth', authRoutes);
app.use('/api/events', eventRoutes);
app.use('/api/bookings', bookingRoutes);

// No route matched this URL.
app.use((req, res) => {
  res.status(404).json({ message: 'Page not found' });
});

app.use(errorHandler);
module.exports = app;