const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/event.model');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');
const { tokenFor, USER_ID } = require('./helpers/tokens');
const { sampleEvent } = require('./helpers/sample-event');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

// Send POST /api/events/:id/book as a normal user.
function book(eventId, body) {
  return request(app)
    .post('/api/events/' + eventId + '/book')
    .set('Authorization', 'Bearer ' + tokenFor('user'))
    .send(body);
}

describe('POST /api/events/:id/book', () => {
  it('books tickets and takes them from the seats', async () => {
    const event = await Event.create(sampleEvent({ price: 500, seatsAvailable: 10 }));

    const response = await book(event.id, { tickets: 2 });

    expect(response.status).toBe(201);
    const booking = response.body.booking;
    expect(booking.user).toBe(USER_ID);
    expect(booking.event).toBe(event.id);
    expect(booking.tickets).toBe(2);
    expect(booking.totalPrice).toBe(1000);
    expect(booking.status).toBe('confirmed');
    expect(booking.bookedAt).toBeDefined();

    const eventAfter = await Event.findById(event.id);
    expect(eventAfter.seatsAvailable).toBe(8);
  });
});
