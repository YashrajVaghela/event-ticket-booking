const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/event.model');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');
const { tokenFor } = require('./helpers/tokens');
const { daysFromNow, sampleEvent } = require('./helpers/sample-event');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

// Send POST /api/events as an admin.
function postEvent(details) {
  return request(app)
    .post('/api/events')
    .set('Authorization', 'Bearer ' + tokenFor('admin'))
    .send(details);
}

// Send PUT /api/events/:id as an admin.
function putEvent(id, changes) {
  return request(app)
    .put('/api/events/' + id)
    .set('Authorization', 'Bearer ' + tokenFor('admin'))
    .send(changes);
}

describe('event details: stricter checks', () => {
  it('rejects a date in the past when creating', async () => {
    const response = await postEvent(sampleEvent({ date: daysFromNow(-1) }));

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Event date must be in the future');
  });

  it('rejects moving an event to a past date', async () => {
    const event = await Event.create(sampleEvent());

    const response = await putEvent(event.id, { date: daysFromNow(-1) });

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Event date must be in the future');
  });

  it('rejects a name made only of numbers', async () => {
    const response = await postEvent(sampleEvent({ name: '34' }));

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Name must be 3 to 100 characters and include letters');
  });

  it('rejects a name that is not text', async () => {
    const response = await postEvent(sampleEvent({ name: 12345 }));

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Name must be 3 to 100 characters and include letters');
  });

  it('treats a name of only spaces as missing', async () => {
    const response = await postEvent(sampleEvent({ name: '    ' }));

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Code, name, venue, category, date, price and seats are required');
  });

  it('rejects a venue made only of numbers', async () => {
    const response = await postEvent(sampleEvent({ venue: '111' }));

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Venue must be 3 to 100 characters and include letters');
  });

  it('rejects a code with spaces or symbols', async () => {
    const response = await postEvent(sampleEvent({ code: 'rock 26!' }));

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Event code must be 3 to 20 letters, numbers or dashes');
  });

  it('saves the code in capitals and trims spaces', async () => {
    const response = await postEvent(sampleEvent({ code: '  rock-26 ', name: '  Rock Night  ' }));

    expect(response.status).toBe(201);
    expect(response.body.event.code).toBe('ROCK-26');
    expect(response.body.event.name).toBe('Rock Night');
  });

  it('sees the same code in small letters as already used', async () => {
    await postEvent(sampleEvent({ code: 'ROCK-26' }));

    const response = await postEvent(sampleEvent({ code: 'rock-26' }));

    expect(response.status).toBe(409);
  });

  it('rejects a price above 1,000,000', async () => {
    const response = await postEvent(sampleEvent({ price: 1000001 }));

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Price can be at most 1,000,000');
  });

  it('rejects more than 100,000 seats', async () => {
    const response = await postEvent(sampleEvent({ seatsAvailable: 100001 }));

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Seats can be at most 100,000');
  });

  it('rejects a price sent as text', async () => {
    const response = await postEvent(sampleEvent({ price: '500' }));

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Price must be a number, 0 or more');
  });
});
