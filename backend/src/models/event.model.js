const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  code: { type: String, unique: true }, // the database also blocks two events with the same code
  name: String,
  venue: String,
  category: String,
  date: Date,
  price: Number,
  seatsAvailable: Number,
  imageUrl: String, // optional photo link; without it the app shows a photo for the category
});

module.exports = mongoose.model('Event', eventSchema);
