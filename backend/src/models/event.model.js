const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  code: String,
  name: String,
  venue: String,
  category: String,
  date: Date,
  price: Number,
  seatsAvailable: Number,
});

module.exports = mongoose.model('Event', eventSchema);
