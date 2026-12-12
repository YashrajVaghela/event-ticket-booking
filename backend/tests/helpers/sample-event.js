const ONE_DAY = 24 * 60 * 60 * 1000; // one day in milliseconds

// A date some days from now. Use a negative number for the past.
function daysFromNow(days) {
  return new Date(Date.now() + days * ONE_DAY);
}

// A good event for tests. Pass "changes" to change some fields.
function sampleEvent(changes) {
  return {
    code: 'ROCK-2026',
    name: 'Rock Night',
    venue: 'Ahmedabad Arena',
    category: 'concert',
    date: daysFromNow(7),
    price: 500,
    seatsAvailable: 100,
    ...changes,
  };
}

module.exports = { daysFromNow, sampleEvent };
