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

describe('POST /api/events', () => {
  it('lets an admin create an event', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', 'Bearer ' + tokenFor('admin'))
      .send(rockNight);

    expect(response.status).toBe(201);
    expect(response.body.event.code).toBe('ROCK-2026');
    expect(response.body.event.seatsAvailable).toBe(100);
  });
});