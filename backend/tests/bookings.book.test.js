const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/event.model');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');
const { tokenFor, USER_ID } = require('./helpers/tokens');
const { daysFromNow, sampleEvent } = require('./helpers/sample-event');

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

  // Each of these ticket values is wrong. The seats must stay at 10.
  const wrongTickets = [0, -1, 2.5, 'two', undefined];
  for (const tickets of wrongTickets) {
    it('rejects tickets = ' + tickets + ' and keeps the seats', async () => {
      const event = await Event.create(sampleEvent({ seatsAvailable: 10 }));

      const response = await book(event.id, { tickets: tickets });

      expect(response.status).toBe(400);
      expect(response.body.message).toBe('Tickets must be a whole number, 1 or more');
      const eventAfter = await Event.findById(event.id);
      expect(eventAfter.seatsAvailable).toBe(10);
    });
  }

  it('rejects more tickets than the seats left, and keeps the seats', async () => {
    const event = await Event.create(sampleEvent({ seatsAvailable: 3 }));

    const response = await book(event.id, { tickets: 4 });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Only 3 seats are left');
    const eventAfter = await Event.findById(event.id);
    expect(eventAfter.seatsAvailable).toBe(3);
  });

  it('rejects a booking for an event that has already started', async () => {
    const event = await Event.create(sampleEvent({ date: daysFromNow(-1), seatsAvailable: 10 }));

    const response = await book(event.id, { tickets: 1 });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('This event has already started');
    const eventAfter = await Event.findById(event.id);
    expect(eventAfter.seatsAvailable).toBe(10);
  });

  it('says when the event does not exist', async () => {
    const response = await book('64b000000000000000000000', { tickets: 1 });

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Event not found');
  });

  it('asks to log in when there is no token', async () => {
    const event = await Event.create(sampleEvent());

    const response = await request(app)
      .post('/api/events/' + event.id + '/book')
      .send({ tickets: 1 });

    expect(response.status).toBe(401);
  });
});
