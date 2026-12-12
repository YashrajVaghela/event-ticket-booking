const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/event.model');
const Booking = require('../src/models/booking.model');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');
const { tokenFor, OTHER_USER_ID } = require('./helpers/tokens');
const { daysFromNow, sampleEvent } = require('./helpers/sample-event');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

// Make an event with 10 seats and book 2 tickets as the main test user.
async function makeBooking() {
  const event = await Event.create(sampleEvent({ seatsAvailable: 10 }));
  const response = await request(app)
    .post('/api/events/' + event.id + '/book')
    .set('Authorization', 'Bearer ' + tokenFor('user'))
    .send({ tickets: 2 });
  return { event, booking: response.body.booking };
}

// Cancel a booking. userId is optional (default: the main test user).
function cancel(bookingId, userId) {
  return request(app)
    .post('/api/bookings/' + bookingId + '/cancel')
    .set('Authorization', 'Bearer ' + tokenFor('user', userId));
}

async function seatsOf(event) {
  const eventNow = await Event.findById(event._id);
  return eventNow.seatsAvailable;
}

describe('POST /api/bookings/:id/cancel', () => {
  it('cancels my booking and gives the seats back', async () => {
    const { event, booking } = await makeBooking();
    expect(await seatsOf(event)).toBe(8);

    const response = await cancel(booking._id);

    expect(response.status).toBe(200);
    expect(response.body.booking.status).toBe('cancelled');
    expect(await seatsOf(event)).toBe(10);
  });

  it('does not let another user cancel my booking', async () => {
    const { event, booking } = await makeBooking();

    const response = await cancel(booking._id, OTHER_USER_ID);

    expect(response.status).toBe(403);
    expect(response.body.message).toBe('You can only cancel your own booking');
    expect(await seatsOf(event)).toBe(8);
  });

  it('does not cancel the same booking twice', async () => {
    const { event, booking } = await makeBooking();
    await cancel(booking._id);

    const response = await cancel(booking._id);

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('This booking is already cancelled');
    expect(await seatsOf(event)).toBe(10);
  });

  it('does not cancel after the event has started', async () => {
    const { event, booking } = await makeBooking();
    await Event.findByIdAndUpdate(event._id, { date: daysFromNow(-1) });

    const response = await cancel(booking._id);

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('This event has already started');
    const bookingNow = await Booking.findById(booking._id);
    expect(bookingNow.status).toBe('confirmed');
  });

  it('says when the booking does not exist', async () => {
    const response = await cancel('64c000000000000000000000');

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Booking not found');
  });
});
