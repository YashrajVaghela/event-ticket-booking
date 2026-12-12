const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/event.model');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');
const { tokenFor } = require('./helpers/tokens');
const { sampleEvent } = require('./helpers/sample-event');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

const PHOTO = 'https://images.example.com/rock-night.jpg';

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

describe('event image URL', () => {
  it('saves an image URL given when creating', async () => {
    const response = await postEvent(sampleEvent({ imageUrl: PHOTO }));

    expect(response.status).toBe(201);
    expect(response.body.event.imageUrl).toBe(PHOTO);
  });

  it('removes spaces around the image URL', async () => {
    const response = await postEvent(sampleEvent({ imageUrl: '  ' + PHOTO + '  ' }));

    expect(response.status).toBe(201);
    expect(response.body.event.imageUrl).toBe(PHOTO);
  });

  it('still creates an event without an image URL', async () => {
    const response = await postEvent(sampleEvent());

    expect(response.status).toBe(201);
    expect(response.body.event.imageUrl).toBeUndefined();
  });

  it('rejects an image URL that is not a web link', async () => {
    const response = await postEvent(sampleEvent({ imageUrl: 'javascript:alert(1)' }));

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Image URL must start with http:// or https://');
  });

  it('rejects an image URL that is not text', async () => {
    const response = await postEvent(sampleEvent({ imageUrl: 12345 }));

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Image URL must start with http:// or https://');
  });

  it('rejects an image URL longer than 500 characters', async () => {
    const response = await postEvent(sampleEvent({ imageUrl: 'https://a.com/' + 'x'.repeat(500) }));

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Image URL can be at most 500 characters');
  });

  it('changes the image URL on update', async () => {
    const event = await Event.create(sampleEvent());

    const response = await putEvent(event.id, { imageUrl: PHOTO });

    expect(response.status).toBe(200);
    expect(response.body.event.imageUrl).toBe(PHOTO);
  });

  it('removes the image URL when updated to empty text', async () => {
    const event = await Event.create(sampleEvent({ imageUrl: PHOTO }));

    const response = await putEvent(event.id, { imageUrl: '' });

    expect(response.status).toBe(200);
    expect(response.body.event.imageUrl).toBeUndefined();
  });
});
