const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/event.model');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');
const { tokenFor } = require('./helpers/tokens');
const { sampleEvent } = require('./helpers/sample-event');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

// Send POST /api/events/:id/add-seats with a token for this role.
function addSeats(eventId, body, role) {
  return request(app)
    .post('/api/events/' + eventId + '/add-seats')
    .set('Authorization', 'Bearer ' + tokenFor(role))
    .send(body);
}

describe('POST /api/events/:id/add-seats', () => {
  it('lets an admin add seats', async () => {
    const event = await Event.create(sampleEvent({ seatsAvailable: 10 }));

    const response = await addSeats(event.id, { seats: 50 }, 'admin');

    expect(response.status).toBe(200);
    expect(response.body.event.seatsAvailable).toBe(60);
  });

  it('rejects seats that are not a whole number of 1 or more', async () => {
    const event = await Event.create(sampleEvent({ seatsAvailable: 10 }));

    const response = await addSeats(event.id, { seats: 0 }, 'admin');

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Seats must be a whole number, 1 or more');
    const eventAfter = await Event.findById(event.id);
    expect(eventAfter.seatsAvailable).toBe(10);
  });

  it('says when the event does not exist', async () => {
    const response = await addSeats('64b000000000000000000000', { seats: 5 }, 'admin');

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Event not found');
  });

  it('does not let a normal user add seats', async () => {
    const event = await Event.create(sampleEvent({ seatsAvailable: 10 }));

    const response = await addSeats(event.id, { seats: 5 }, 'user');

    expect(response.status).toBe(403);
  });
});
