const request = require('supertest');
const app = require('../src/app');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');
const { tokenFor } = require('./helpers/tokens');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

// A date one week from now, so the event is in the future.
const nextWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

const rockNight = {
  code: 'ROCK-2026',
  name: 'Rock Night',
  venue: 'Ahmedabad Arena',
  category: 'concert',
  date: nextWeek,
  price: 500,
  seatsAvailable: 100,
};

// Send POST /api/events as an admin.
function postEvent(details) {
  return request(app)
    .post('/api/events')
    .set('Authorization', 'Bearer ' + tokenFor('admin'))
    .send(details);
}

describe('POST /api/events', () => {
  it('lets an admin create an event', async () => {
    const response = await postEvent(rockNight);

    expect(response.status).toBe(201);
    expect(response.body.event.code).toBe('ROCK-2026');
    expect(response.body.event.seatsAvailable).toBe(100);
  });

  it('rejects an event code that is already used', async () => {
    await postEvent(rockNight);

    const response = await postEvent({ ...rockNight, name: 'Another Rock Night' });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe('Event code is already used');
  });

  it('does not let a normal user create an event', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', 'Bearer ' + tokenFor('user'))
      .send(rockNight);

    expect(response.status).toBe(403);
  });

  it('rejects an event with a missing field', async () => {
    const response = await postEvent({ ...rockNight, name: '' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      'Code, name, venue, category, date, price and seats are required'
    );
  });

  it('rejects an unknown category', async () => {
    const response = await postEvent({ ...rockNight, category: 'party' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe(
      'Category must be concert, conference, sports or theatre'
    );
  });

  it('rejects a wrong date', async () => {
    const response = await postEvent({ ...rockNight, date: 'not-a-date' });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Date is not valid');
  });

  it('rejects a negative price', async () => {
    const response = await postEvent({ ...rockNight, price: -10 });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Price must be a number, 0 or more');
  });

  it('rejects seats that are not a whole number', async () => {
    const response = await postEvent({ ...rockNight, seatsAvailable: 2.5 });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Seats must be a whole number, 0 or more');
  });
});
