const express = require('express');
const request = require('supertest');
const jwt = require('jsonwebtoken');
const authenticate = require('../src/middleware/authenticate');
const errorHandler = require('../src/middleware/error-handler');

// A tiny app only for this test: one route behind the middleware.
const app = express();
app.get('/private', authenticate, (req, res) => {
  res.json({ user: req.user });
});
app.use(errorHandler);

describe('authenticate middleware', () => {
  it('lets a request with a good token through and sets req.user', async () => {
    const token = jwt.sign({ id: 'user-1', role: 'user' }, process.env.JWT_SECRET);

    const response = await request(app)
      .get('/private')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user).toEqual({ id: 'user-1', role: 'user' });
  });

  it('rejects a request with no token', async () => {
    const response = await request(app).get('/private');

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Please log in to continue');
  });

  it('rejects a bad token', async () => {
    const response = await request(app)
      .get('/private')
      .set('Authorization', 'Bearer not-a-real-token');

    expect(response.status).toBe(401);
    expect(response.body.message).toBe('Please log in to continue');
  });
});