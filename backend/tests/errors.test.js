const request = require('supertest');
const app = require('../src/app');

describe('error answers', () => {
  it('gives 400 for a body that is not valid JSON', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .set('Content-Type', 'application/json')
      .send('{ "email": ');

    expect(response.status).toBe(400);
    expect(response.body.message).toBe('The request body is not valid JSON');
  });

  it('gives a JSON 404 for an unknown URL', async () => {
    const response = await request(app).get('/api/nothing-here');

    expect(response.status).toBe(404);
    expect(response.body.message).toBe('Page not found');
  });
});
