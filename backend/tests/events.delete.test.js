const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/event.model');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');
const { tokenFor } = require('./helpers/tokens');
const { sampleEvent } = require('./helpers/sample-event');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

describe('DELETE /api/events/:id', () => {
  it('lets an admin delete an event', async () => {
    const event = await Event.create(sampleEvent());

    const response = await request(app)
      .delete('/api/events/' + event.id)
      .set('Authorization', 'Bearer ' + tokenFor('admin'));

    expect(response.status).toBe(200);
    expect(response.body.message).toBe('Event deleted');
    expect(await Event.findById(event.id)).toBeNull();
  });

  it('does not delete an event that has confirmed bookings', async () => {
    const event = await Event.create(sampleEvent({ seatsAvailable: 10 }));
    await request(app)
      .post('/api/events/' + event.id + '/book')
      .set('Authorization', 'Bearer ' + tokenFor('user'))
      .send({ tickets: 1 });

    const response = await request(app)
      .delete('/api/events/' + event.id)
      .set('Authorization', 'Bearer ' + tokenFor('admin'));

    expect(response.status).toBe(409);
    expect(response.body.message).toBe('This event has bookings, so it cannot be deleted');
    expect(await Event.findById(event.id)).not.toBeNull();
  });

  it('says when the event does not exist', async () => {
    const response = await request(app)
      .delete('/api/events/64b000000000000000000000')
      .set('Authorization', 'Bearer ' + tokenFor('admin'));

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Event not found');
  });

  it('does not let a normal user delete an event', async () => {
    const event = await Event.create(sampleEvent());

    const response = await request(app)
      .delete('/api/events/' + event.id)
      .set('Authorization', 'Bearer ' + tokenFor('user'));

    expect(response.status).toBe(403);
    expect(await Event.findById(event.id)).not.toBeNull();
  });
});
