const request = require('supertest');
const app = require('../src/app');

describe('CORS', () => {
  it('lets the frontend address call the API', async () => {
    const response = await request(app)
      .get('/api/health')
      .set('Origin', 'http://localhost:5173');

    expect(response.headers['access-control-allow-origin']).toBe('http://localhost:5173');
  });
});
