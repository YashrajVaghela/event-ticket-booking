const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/event.model');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');
const { tokenFor } = require('./helpers/tokens');
const { daysFromNow, sampleEvent } = require('./helpers/sample-event');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

describe('GET /api/events', () => {
  it('shows only upcoming events, soonest first', async () => {
    await Event.create(sampleEvent({ code: 'LATER', date: daysFromNow(10) }));
    await Event.create(sampleEvent({ code: 'PAST', date: daysFromNow(-1) }));
    await Event.create(sampleEvent({ code: 'SOON', date: daysFromNow(2) }));

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', 'Bearer ' + tokenFor('user'));

    expect(response.status).toBe(200);
    const codes = response.body.events.map((event) => event.code);
    expect(codes).toEqual(['SOON', 'LATER']);
  });

  it('asks to log in when there is no token', async () => {
    const response = await request(app).get('/api/events');

    expect(response.status).toBe(401);
  });
});
