const request = require('supertest');
const app = require('../src/app');
const Event = require('../src/models/event.model');
const { startDatabase, clearDatabase, stopDatabase } = require('./helpers/database');
const { tokenFor } = require('./helpers/tokens');
const { daysFromNow, sampleEvent } = require('./helpers/sample-event');

beforeAll(startDatabase);
afterEach(clearDatabase);
afterAll(stopDatabase);

// Three upcoming events and one past event to search in.
beforeEach(async () => {
  await Event.create(sampleEvent({
    code: 'ROCK', name: 'Rock Night', venue: 'Ahmedabad Arena',
    category: 'concert', date: daysFromNow(3), price: 500,
  }));
  await Event.create(sampleEvent({
    code: 'TECH', name: 'Tech Summit', venue: 'Mumbai Expo Hall',
    category: 'conference', date: daysFromNow(10), price: 2000,
  }));
  await Event.create(sampleEvent({
    code: 'CRICKET', name: 'Cricket Final', venue: 'Ahmedabad Stadium',
    category: 'sports', date: daysFromNow(20), price: 800,
  }));
  await Event.create(sampleEvent({
    code: 'OLD-ROCK', name: 'Rock Night', venue: 'Ahmedabad Arena',
    category: 'concert', date: daysFromNow(-5), price: 500,
  }));
});

// Search and return only the codes of the events found.
async function searchCodes(filters) {
  const response = await request(app)
    .get('/api/events/search')
    .query(filters)
    .set('Authorization', 'Bearer ' + tokenFor('user'));

  expect(response.status).toBe(200);
  return response.body.events.map((event) => event.code);
}

describe('GET /api/events/search', () => {
  it('finds by part of the name, in any letter case', async () => {
    expect(await searchCodes({ name: 'rock' })).toEqual(['ROCK']);
  });

  it('finds by part of the venue', async () => {
    expect(await searchCodes({ venue: 'ahmedabad' })).toEqual(['ROCK', 'CRICKET']);
  });

  it('finds by category', async () => {
    expect(await searchCodes({ category: 'conference' })).toEqual(['TECH']);
  });

  it('finds by date range', async () => {
    const codes = await searchCodes({ from: daysFromNow(5).toISOString(), to: daysFromNow(15).toISOString() });
    expect(codes).toEqual(['TECH']);
  });

  it('finds by price range', async () => {
    expect(await searchCodes({ minPrice: 600, maxPrice: 1000 })).toEqual(['CRICKET']);
  });

  it('can mix filters', async () => {
    expect(await searchCodes({ venue: 'ahmedabad', maxPrice: 600 })).toEqual(['ROCK']);
  });

  it('shows all upcoming events when there are no filters', async () => {
    expect(await searchCodes({})).toEqual(['ROCK', 'TECH', 'CRICKET']);
  });

  it('rejects a filter that is not valid', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .query({ minPrice: 'cheap' })
      .set('Authorization', 'Bearer ' + tokenFor('user'));

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('Search filters are not valid');
  });
});
