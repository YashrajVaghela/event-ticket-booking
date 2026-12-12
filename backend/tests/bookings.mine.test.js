const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/event.model');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');
const { tokenFor, OTHER_USER_ID } = require('./helpers/tokens');
const { sampleEvent } = require('./helpers/sample-event');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

// Book tickets as a user. userId is optional (default: the main test user).
function book(eventId, tickets, userId) {
  return request(app)
    .post('/api/events/' + eventId + '/book')
    .set('Authorization', 'Bearer ' + tokenFor('user', userId))
    .send({ tickets: tickets });
}

describe('GET /api/bookings/me', () => {
  it('shows only my bookings, newest first, with event details', async () => {
    const rock = await Event.create(sampleEvent({ code: 'ROCK', name: 'Rock Night' }));
    const jazz = await Event.create(sampleEvent({ code: 'JAZZ', name: 'Jazz Evening' }));
    await book(rock.id, 1);
    await book(jazz.id, 2);
    await book(rock.id, 3, OTHER_USER_ID); // someone else's booking

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', 'Bearer ' + tokenFor('user'));

    expect(response.status).toBe(200);
    const bookings = response.body.bookings;
    expect(bookings.length).toBe(2);
    expect(bookings[0].event.name).toBe('Jazz Evening');
    expect(bookings[0].tickets).toBe(2);
    expect(bookings[1].event.name).toBe('Rock Night');
  });

  it('keeps the price from booking time when the event price changes', async () => {
    const event = await Event.create(sampleEvent({ price: 500 }));
    await book(event.id, 2);
    await Event.findByIdAndUpdate(event.id, { price: 900 });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', 'Bearer ' + tokenFor('user'));

    expect(response.body.bookings[0].totalPrice).toBe(1000);
  });
});
