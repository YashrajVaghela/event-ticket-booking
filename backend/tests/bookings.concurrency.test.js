const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/event.model');
const Booking = require('../src/models/booking.model');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');
const { tokenFor } = require('./helpers/tokens');
const { sampleEvent } = require('./helpers/sample-event');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

describe('booking at the same moment', () => {
  it('never sells more tickets than the seats', async () => {
    const event = await Event.create(sampleEvent({ seatsAvailable: 5 }));

    // 20 people each try to book 1 ticket at the same time.
    const requests = [];
    for (let i = 0; i < 20; i++) {
      const oneRequest = request(app)
        .post('/api/events/' + event.id + '/book')
        .set('Authorization', 'Bearer ' + tokenFor('user'))
        .send({ tickets: 1 });
      requests.push(oneRequest);
    }
    const responses = await Promise.all(requests);

    const booked = responses.filter((response) => response.status === 201);
    expect(booked.length).toBe(5);

    const eventAfter = await Event.findById(event.id);
    expect(eventAfter.seatsAvailable).toBe(0);
    expect(await Booking.countDocuments()).toBe(5);
  });
});
