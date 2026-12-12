const Event = require('../src/models/event.model');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');
const { putEvent } = require('./helpers/admin-requests');
const { sampleEvent } = require('./helpers/sample-event');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

describe('PUT /api/events/:id', () => {
  it('lets an admin change an event', async () => {
    const event = await Event.create(sampleEvent());

    const response = await putEvent(event.id, { price: 800 });

    expect(response.status).toBe(200);
    expect(response.body.event.price).toBe(800);
    expect(response.body.event.code).toBe('ROCK-2026');
  });

  it('rejects a code that another event already uses', async () => {
    await Event.create(sampleEvent({ code: 'JAZZ-2026' }));
    const event = await Event.create(sampleEvent({ code: 'ROCK-2026' }));

    const response = await putEvent(event.id, { code: 'JAZZ-2026' });

    expect(response.status).toBe(409);
    expect(response.body.message).toBe('Event code is already used');
  });

  it('checks the new details too', async () => {
    const event = await Event.create(sampleEvent());

    const response = await putEvent(event.id, { category: 'party' });

    expect(response.status).toBe(400);
  });

  it('says when the event does not exist', async () => {
    const response = await putEvent('64b000000000000000000000', { price: 800 });

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Event not found');
  });

  it('says not found for an id with a wrong format', async () => {
    const response = await putEvent('abc', { price: 800 });

    expect(response.status).toBe(404);
  });
});
